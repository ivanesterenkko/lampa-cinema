    // Native markers belong to a release. Online markers belong to an episode.
    // Keep requests opt-in, tied to one session, and independent of playback startup.
    var skipCache = [];
    function skipSetting(key, fallback) {
        return Lampa.Storage && Lampa.Storage.get ? Lampa.Storage.get(key, fallback) : fallback;
    }
    function skipKind(m) {
        var label = String(m.type || m.label || '') + ' ' + String(m.title || '');
        if (/post.?credit|after.?credit|после титр|mid.?credit/i.test(label)) return 'scene';
        if (/preview|trailer|анонс/i.test(label)) return 'preview';
        if (/credits?|outro|титр|^ed\b/i.test(label)) return 'tail';
        if (/recap|previously|повтор|предыдущ/i.test(label)) return 'recap';
        if (/intro|opening|заставк|^op\b/i.test(label)) return 'intro';
        return '';
    }
    function skipValid(m,duration) {
        return m && isFinite(m.start) && isFinite(m.end) && m.start >= 0 &&
            m.start < Math.min(600,duration*.45) && m.end <= duration*.55 &&
            m.end-m.start >= 5 && m.end-m.start <= 240;
    }
    function skipParse(body,ep) {
        var result = [];
        if (!body || typeof body !== 'object' ||
            (body.season != null && +body.season !== ep.season) ||
            (body.episode != null && +body.episode !== ep.episode) ||
            (body.imdb_id && body.imdb_id !== ep.imdb) ||
            (body.tmdb_id && +body.tmdb_id !== ep.id)) return result;
        function read(value,type) {
            if (!value || typeof value !== 'object') return;
            if (value.videoId && value.videoId !== ep.imdb+':'+ep.season+':'+ep.episode) return;
            if (type === 'scene') {result.push({type:'scene'});return;}
            var a = value.start_ms != null ? value.start_ms/1000 : value.start_sec != null ? +value.start_sec : value.start;
            var b = value.end_ms != null ? value.end_ms/1000 : value.end_sec != null ? +value.end_sec : value.end;
            if (type === 'tail') {
                if (b != null && isFinite(b)) result.push({type:'tail',end:+b});
                return;
            }
            if ((type === 'intro' || type === 'recap') && a != null && b != null && isFinite(a) && isFinite(b) && +a >= 0 && +b > +a) {
                result.push({type:type,start:+a,end:+b,source:'online'});
            }
        }
        if (Array.isArray(body)) body.slice(0,40).forEach(function (m) {if (m) read(m,skipKind(m));});
        else {
            ['intro','recap','credits','outro','post_credits','mid_credits'].forEach(function (name) {
                var value = body[name];
                (Array.isArray(value) ? value.slice(0,10) : [value]).forEach(function (m) {
                    read(m,skipKind({type:name}));
                });
            });
            if (body.post_credits===true || body.mid_credits===true) result.push({type:'scene'});
            if (body.no_intro === true) result.push({type:'no_intro'});
            if (body.no_recap === true) result.push({type:'no_recap'});
        }
        return result;
    }
    function skipReconcile(groups,duration) {
        var result = [];
        ['intro','recap'].forEach(function (kind) {
            var votes = [], conflict = false;
            groups.forEach(function (list) {
                var found;
                list.forEach(function (m) {
                    if (m.type === 'no_'+kind) conflict = true;
                    if (m.type !== kind || !skipValid(m,duration)) return;
                    if (found) conflict = true;
                    else found = m;
                });
                if (found) votes.push(found);
            });
            if (!votes.length) return;
            var ref = votes[0];
            var agree = votes.every(function (m) {return Math.abs(m.start-ref.start)<=2 && Math.abs(m.end-ref.end)<=2;});
            result.push({type:kind,start:ref.start,end:ref.end,source:'online',trusted:!conflict && agree && votes.length>=2});
        });
        if (result.length===2 && result[0].start<result[1].end && result[1].start<result[0].end) {
            result[0].trusted = result[1].trusted = false;
        }
        return result;
    }
    function skipLoad(s,live) {
        if (s.type !== 'tv' || !s.smart.mode || !s.smart.online || typeof window === 'undefined' || !window.XMLHttpRequest) return;
        var card = s.card || {}, id = Number(s.key.split('_').pop()), imdb = s.smart.imdb || card.imdb_id || (card.external_ids || {}).imdb_id;
        var ep = {id:id,imdb:imdb,season:+s.season,episode:+s.episode};
        if (!(id>0) || (card.id && +card.id !== id) || (card.source && !/^(tmdb|cub)$/.test(card.source)) ||
            !(ep.season>0 && ep.episode>0) || !/^\d+$/.test(String(s.season)) || !/^\d+$/.test(String(s.episode))) return;
        if (!/^tt\d{7,10}$/.test(imdb) && !s.smart.resolved && Lampa.Api && Lampa.Api.sources &&
            Lampa.Api.sources.tmdb && Lampa.Api.sources.tmdb.get) {
            s.smart.resolved=true;
            s.smart.waiting=true;
            var settled=false;
            function proceed(ids) {
                if (settled || !live() || s.profile!==watchKey()) return;
                settled=true;
                clearTimeout(s.smart.timer);
                s.smart.waiting=false;
                if (ids && /^tt\d{7,10}$/.test(ids.imdb_id)) s.smart.imdb=ids.imdb_id;
                skipLoad(s,live);
            }
            s.smart.timer=setTimeout(proceed,1800);
            try {Lampa.Api.sources.tmdb.get('tv/'+id+'/external_ids',{},proceed,function () {proceed();});}
            catch (ignore) {proceed();}
            return;
        }
        var key = [s.profile,id,ep.season,ep.episode,imdb].join('|');
        var hit = skipCache.filter(function (c) {return c.key===key && c.until>Date.now();})[0];
        if (hit) {s.smart.groups=hit.groups;s.smart.duration=0;if (s.smart.onReady) s.smart.onReady();return;}
        s.smart.waiting=true;
        var suffix = '&season='+ep.season+'&episode='+ep.episode;
        var urls = ['https://api.theintrodb.org/v4/media?tmdb_id='+id+suffix];
        if (/^tt\d{7,10}$/.test(imdb)) {
            urls.push('https://api.introdb.app/segments?imdb_id='+imdb+suffix);
            urls.push('https://introhater.com/api/segments/'+imdb+':'+ep.season+':'+ep.episode);
        }
        var groups = [], remaining = urls.length, requests = s.smart.requests;
        function complete(index,list) {
            if (!live() || s.profile !== watchKey()) return;
            groups[index]=list;
            if (--remaining) return;
            s.smart.waiting=false;
            s.smart.groups=groups;
            s.smart.duration=0;
            if (s.smart.onReady) s.smart.onReady();
            if (groups.some(function (g) {return g.length;})) {
                skipCache.unshift({key:key,until:Date.now()+3600000,groups:groups});
                if (skipCache.length>40) skipCache.pop();
            }
        }
        urls.forEach(function (url,index) {
            var xhr, ended=false;
            function done() {
                if (ended) return;
                ended=true;
                var list=[];
                try {if (xhr.status===200 && xhr.responseText.length<100000) list=skipParse(JSON.parse(xhr.responseText),ep);} catch (ignore) {}
                complete(index,list);
            }
            try {
                xhr=new window.XMLHttpRequest();
                requests.push(xhr);
                xhr.open('GET',url,true);xhr.timeout=4000;
                xhr.onload=xhr.onerror=xhr.ontimeout=xhr.onabort=done;
                xhr.send();
            } catch (ignore) {done();}
        });
    }
    function skipGap(media) {
        try {
            var tracks=media && media.textTracks;
            for (var i=0;tracks && i<tracks.length;i++) {
                var track=tracks[i];
                if (track.mode==='disabled' || !/^(subtitles|captions)$/.test(track.kind)) continue;
                var cues=track.cues, last=0, best=0, candidate;
                if (!cues || cues.length<3) continue;
                for (var j=0;j<cues.length && j<500;j++) {
                    var cue=cues[j], start=+cue.startTime, gap=start-last;
                    if (last>360) break;
                    if (gap>=15 && gap<=150 && gap>best) {
                        best=gap;candidate={type:'intro',start:last,end:start,source:'subs',trusted:false};
                    }
                    last=Math.max(last,+cue.endTime);
                }
                if (candidate) return candidate;
            }
        } catch (ignore) {}
    }
    function skipState() {
        return {mode:cinemaNumber('lc_skip_mode',2,[0,1,2,3]),recap:skipSetting('lc_skip_recap',true),
            online:skipSetting('lc_skip_online',false),subs:skipSetting('lc_skip_subs',true),
            protect:skipSetting('lc_skip_protect',true),groups:[],requests:[],tries:0,next:0};
    }
    function skipUpdate(s,media) {
        var st=s.smart, d=s.duration, t=s.current;
        if (st.duration!==d) {
            st.duration=d;st.marks=[];st.scene=false;s.tail=null;
            var seg=s.segments, nativeList=seg && Array.isArray(seg.skip) && Math.abs(+seg.duration_ms/1000-d)<=2 ? seg.skip : [];
            nativeList.forEach(function (m) {
                if (!m) return;
                var kind=skipKind(m), detected=watchMarker(m,d);
                if (kind==='scene' || (kind==='tail' && +m.end<d-2)) st.scene=true;
                if (detected==='tail' && (!kind || kind==='tail')) s.tail=m;
                if (detected==='intro' && (!kind || kind==='intro' || kind==='recap')) {
                    var item={type:kind||'intro',start:+m.start,end:+m.end,source:'native'};
                    item.trusted=!!kind && skipValid(item,d) && Math.abs(seg.duration_ms/1000-d)<=2;
                    st.marks.push(item);
                }
            });
            st.groups.forEach(function (g) {g.forEach(function (m) {
                if (m.type==='scene' || (m.type==='tail' && m.end<d-2)) st.scene=true;
            });});
            skipReconcile(st.groups,d).forEach(function (m) {
                st.marks.forEach(function (nativeMark) {
                    if (nativeMark.type===m.type && (Math.abs(nativeMark.start-m.start)>2 || Math.abs(nativeMark.end-m.end)>2)) nativeMark.trusted=false;
                });
                if (!st.marks.some(function (b) {return b.type===m.type || (b.start<m.end && m.start<b.end);})) st.marks.push(m);
            });
        }
        if (st.waiting || !st.mode || s.type!=='tv' || !st.subs || t>360 || st.tries>=4 || t<st.next ||
            st.marks.some(function (m) {return m.type==='intro';})) return;
        st.next=t+3;st.tries++;
        var gap=skipGap(media);
        if (skipValid(gap,d) && !st.marks.some(function (m) {return m.start<gap.end && gap.start<m.end;})) st.marks.push(gap);
    }
    function skipChoice(s,m,value) {
        var storage='lc_skip_choices_'+s.profile, name=s.key+'_'+m.type;
        var choices=skipSetting(storage,[]);
        if (!Array.isArray(choices)) choices=[];
        if (value===undefined) return choices.indexOf(name)>=0;
        choices=choices.filter(function (key) {return key!==name;});
        if (value) choices.unshift(name);
        try {Lampa.Storage.set(storage,choices.slice(0,150));} catch (ignore) {}
    }
    // The local key stays out of Lampa's synced settings.
    function companionLocal(name, value) {
        try {
            var store=window.localStorage, key='cinema_companion_'+name;
            if (value===null) store.removeItem(key);
            else if (value!==undefined) store.setItem(key,value);
            return store.getItem(key)||'';
        } catch (ignore) {return '';}
    }
    function companionRequest(body, callback) {
        var sent=false;
        function finish(data) {
            if (sent) return;
            sent=true;
            if (callback) callback(data && data.ok ? data : null);
        }
        try {
            if (body.op!=='pair') {
                body.key=companionLocal('key');
                if (!body.key) return finish();
            }
            var req=new window.XMLHttpRequest();
            req.open('POST','http://127.0.0.1:37941/v1',true);
            req.timeout=3000;
            req.onerror=req.ontimeout=req.onabort=function () {finish();};
            req.onload=function () {
                var response;
                try {response=JSON.parse(req.responseText);} catch (ignore) {}
                finish(response);
            };
            req.send(JSON.stringify(body));
        } catch (ignore) {finish();}
    }
    function companionPacket(s,op) {
        var st=s.smart, nativeDuration=+(s.segments||{}).duration_ms||0;
        s.duration=nativeDuration/1000 || s.length || 3600;
        st.duration=0;
        skipUpdate(s,null);
        var packet={op:op,id:s.id,duration:nativeDuration,mode:st.mode,sleep:cinemaNumber('lc_sleep',0,[0,15,30,60]),
            remaining:skipSetting('lc_remaining',false),marks:[],next:false};
        if (!st.mode) return packet;
        if (s.type==='tv') st.marks.slice(0,6).forEach(function (m) {
            if (!skipValid(m,s.duration) || (m.type==='recap'&&!st.recap)) return;
            packet.marks.push({type:m.type,a:Math.round(m.start*1000),b:Math.round(m.end*1000),
                trusted:!!m.trusted&&!st.waiting,remember:skipChoice(s,m)});
        });
        if (s.next && s.tail && !st.waiting && !(st.protect&&st.scene)) {
            packet.next=true;
            packet.marks.push({type:'next',a:Math.round(s.tail.start*1000),b:nativeDuration});
        }
        return packet;
    }
    function companionStart(x,data,list,live) {
        if (!companionLocal('key')) return;
        var t=data.timeline, type=String(t.card).match(/(?:^|_)(tv|movie)_\d+$/);
        if (!type) return;
        var s={id:Date.now().toString(36)+Math.random().toString(36).slice(2),key:t.card,profile:x.profile,
            season:t.season,episode:t.episode,card:data.card,type:type[1],segments:data.segments,
            current:0,length:+t.duration,smart:skipState()};
        s.smart.subs=false;
        list.some(function (item,i) {
            if (!item || !item.timeline || item.timeline.hash!==t.hash) return false;
            var n=list[i+1] && list[i+1].timeline;
            s.next=!!n && !n.stop_recording && n.card===t.card && +n.season===+t.season && +n.episode===+t.episode+1;
            return true;
        });
        x.link=s;x.hash=t.hash;
        var ready=false,changed=false;
        s.smart.onReady=function () {
            if (live() && s.profile===watchKey()) {
                if (ready) companionRequest(companionPacket(s,'marks'));
                else changed=true;
            }
        };
        skipLoad(s,live);
        var packet=companionPacket(s,'start');
        companionRequest(packet,function (result) {
            ready=!!result;
            if (ready && changed) s.smart.onReady();
        });
    }
