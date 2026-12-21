    function cinemaNumber(name, fallback, allowed) {
        var value = Number(Lampa.Storage && Lampa.Storage.get ? Lampa.Storage.get(name, fallback) : fallback);
        return allowed.indexOf(value) >= 0 ? value : fallback;
    }
    function watchedPercent() { return cinemaNumber('lc_finished_percent', 90, [85, 90, 95, 100]); }
    function minimumWatch() { return cinemaNumber('lc_min_seconds', 60, [15, 30, 60, 120]); }
    function reachedEnd(time, duration, percent) {
        return +duration > 0 && +time > 0 ? +time >= +duration * watchedPercent() / 100 : +percent >= watchedPercent();
    }
    function markWatched(card, watch) {
        var t = Lampa.Timeline, series = kind(card, 'movie') === 'tv';
        if (!t || !t.link || !watch || (series && !(+watch.episode > 0))) return false;
        var link = t.link(card, watch.season, watch.episode);
        if (!link || !link.card) return false;
        var record = {season:watch.season, episode:watch.episode, done:true, at:Date.now()};
        var entries = t.filename && Lampa.Storage.get(t.filename(), {}), hash, latest = -1;
        Object.keys(entries || {}).forEach(function (key) {
            var item = entries[key];
            if (!item || item.card !== link.card || (series && (+item.episode !== +watch.episode || +item.season !== +watch.season))) return;
            if ((+item.updated || 0) > latest) { hash = key; latest = +item.updated || 0; }
        });
        if (t.update) {
            var view = hash ? entries[hash] : series ? t.watchedEpisode && t.watchedEpisode(card, watch.season, watch.episode, true) : t.watched && t.watched(card, true);
            if (view && (hash || view.hash)) {
                var duration = +view.duration || +watch.duration || 0;
                var value = {hash:hash || view.hash, card:link.card, percent:100, time:duration, duration:duration, updated:record.at};
                if (series) { value.season = watch.season; value.episode = watch.episode; }
                if (view.profile != null) value.profile = view.profile;
                t.update(value);
            }
        }
        saveWatch(link.card, record);
        setCreditsCompleted(link.card, !series || isFinalSeriesEpisode(card, watch.season, watch.episode));
        return true;
    }
    function continueTimelineIndex() {
        var timeline = Lampa.Timeline;
        if (!timeline || !timeline.filename || !timeline.link || !Lampa.Storage || !Lampa.Storage.get) return null;
        try {
            var entries = Lampa.Storage.get(timeline.filename(), {}), index = {};
            if (!entries || typeof entries !== 'object') return index;
            Object.keys(entries).forEach(function (key) {
                var entry = entries[key];
                if (!entry || typeof entry !== 'object') return;
                var id = typeof entry.card + ':' + String(entry.card), group = index[id] || (index[id] = {});
                if (!group.any || (Number(entry.updated) || 0) > (Number(group.any.updated) || 0)) group.any = entry;
                if (entry.season != null && entry.episode != null && /^\d+$/.test(String(entry.season)) && /^\d+$/.test(String(entry.episode)) && (!group.series || (Number(entry.updated) || 0) > (Number(group.series.updated) || 0))) group.series = entry;
            });
            return index;
        } catch (ignore) { return null; }
    }
    function continueDetails(card, timelineIndex) {
        var result = { progress: 0, season: null, episode: null, time: 0, duration: 0 }, timeline = Lampa.Timeline;
        if (!timeline) return result;
        var series = kind(card, 'movie') === 'tv', latest = null;
        try {
            if (timeline.filename && timeline.link && Lampa.Storage && Lampa.Storage.get) {
                var link = timeline.link(card, 0, 0), entries = timelineIndex ? null : Lampa.Storage.get(timeline.filename(), {});
                if (link && link.card && timelineIndex) {
                    var group = timelineIndex[typeof link.card + ':' + String(link.card)];
                    latest = group && (series ? group.series : group.any) || null;
                } else if (link && link.card && entries && typeof entries === 'object') Object.keys(entries).forEach(function (key) {
                    var entry = entries[key];
                    if (!entry || typeof entry !== 'object' || entry.card !== link.card) return;
                    if (series && (entry.season == null || entry.episode == null || !/^\d+$/.test(String(entry.season)) || !/^\d+$/.test(String(entry.episode)))) return;
                    if (!latest || (Number(entry.updated) || 0) > (Number(latest.updated) || 0)) latest = entry;
                });
            }
            if (!latest && !series && timeline.watched && card.original_title) {
                var value = timeline.watched(card, true);
                latest = typeof value === 'number' ? { percent: value } : value;
            }
            if (!latest && series && Lampa.Storage && Lampa.Storage.get && Lampa.Utils && Lampa.Utils.hash) {
                // The index lives for one render, including its online fallback.
                var history = timelineIndex && timelineIndex.online;
                if (!history) {
                    history = Lampa.Storage.get('online_watched_last', {}) || {};
                    if (timelineIndex) timelineIndex.online = history;
                }
                var remembered = history[Lampa.Utils.hash(card.original_name || card.original_title || '')];
                if (remembered && /^\d+$/.test(String(remembered.season)) && /^\d+$/.test(String(remembered.episode))) {
                    result.season = Number(remembered.season); result.episode = Number(remembered.episode);
                    if (timeline.watchedEpisode) latest = timeline.watchedEpisode(card, result.season, result.episode, true);
                }
            }
            if (latest) {
                if (series && latest.season != null && latest.episode != null) { result.season = Number(latest.season); result.episode = Number(latest.episode); }
                result.updated = Number(latest.updated) || 0;
                result.progress = Math.max(0, Math.min(100, Number(latest.percent) || 0));
                result.time = Math.max(0, Number(latest.time) || 0); result.duration = Math.max(0, Number(latest.duration) || 0);
            }
        } catch (ignore) {}
        return result;
    }
    function continueCaption(info) {
        var parts = [];
        if (info.season != null && info.episode != null && isFinite(info.season) && isFinite(info.episode)) parts.push('Сезон ' + info.season + ' · Серия ' + info.episode);
        if (info.next) parts.push("Следующая серия");
        var remaining = info.duration > info.time && info.time > 0 ? Math.ceil((info.duration - info.time) / 60) : 0;
        if (remaining > 0) parts.push('Осталось ' + (remaining >= 60 ? Math.floor(remaining / 60) + ' ч ' : '') + (remaining % 60 ? remaining % 60 + ' мин' : ''));
        else if (info.time > 0) parts.push('Просмотрено ' + Math.max(1, Math.floor(info.time / 60)) + ' мин');
        return parts.join('  ·  ');
    }

    function creditsStorageKey() {
        try { return 'lc_completed_credits_' + (Lampa.Timeline && Lampa.Timeline.filename ? Lampa.Timeline.filename() : 'default'); }
        catch (ignore) { return 'lc_completed_credits_default'; }
    }
    function creditsCompleted() {
        try {
            var saved = Lampa.Storage && Lampa.Storage.get ? Lampa.Storage.get(creditsStorageKey(), {}) : {};
            return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
        } catch (ignore) { return {}; }
    }
    function setCreditsCompleted(key, completed) {
        if (!key || !Lampa.Storage || !Lampa.Storage.set) return;
        try {
            var old = creditsCompleted(), next = {};
            Object.keys(old).forEach(function (item) { if (item !== key) next[item] = old[item]; });
            if (completed) next[key] = Date.now();
            Lampa.Storage.set(creditsStorageKey(), next);
        } catch (ignore) {}
    }
    function isFinalSeriesEpisode(card, season, episode) {
        if (!card || !card.last_episode_to_air || card.next_episode_to_air) return false;
        var status = String(card.status || '').toLowerCase(), last = card.last_episode_to_air;
        return (status === 'ended' || status === 'canceled' || status === 'cancelled') && season != null && episode != null && last.season_number != null && last.episode_number != null && Number(season) === Number(last.season_number) && Number(episode) === Number(last.episode_number);
    }
    function continueIsComplete(card, info, completed) {
        var key;
        try { key = Lampa.Timeline && Lampa.Timeline.link && Lampa.Timeline.link(card, 0, 0); } catch (ignore) {}
        if (key && key.card && completed[key.card]) return true;
        if (info.progress < 100) return false;
        return kind(card, 'movie') !== 'tv' || isFinalSeriesEpisode(card, info.season, info.episode);
    }
    function watchKey() { return 'lc_watch_' + creditsStorageKey(); }
    function watchState() { return Lampa.Storage && Lampa.Storage.get ? Lampa.Storage.get(watchKey(), {}) || {} : {}; }
    function saveWatch(id, value) {
        var all = watchState();
        if (value) all[id] = value;
        else delete all[id];
        Lampa.Storage.set(watchKey(), all);
    }
    function episodeAfter(card, info) {
        var season = Number(info.season), episode = Number(info.episode);
        if (!season || !episode) return null;
        var last = card.last_episode_to_air, count = 0;
        (Array.isArray(card.seasons) ? card.seasons : []).forEach(function (part) {
            if (part && +part.season_number === season) count = +part.episode_count;
        });
        if (last && (+last.season_number < season || (+last.season_number === season && +last.episode_number <= episode))) return { waiting: true };
        if (count && episode >= count) {
            if (!last || +last.season_number <= season) return { waiting: true };
            return { season: season + 1, episode: 1 };
        }
        if (count || (last && +last.season_number === season)) return { season: season, episode: episode + 1 };
        return null;
    }
    function nextInPlaylist(s) {
        var list = Lampa.PlayerPlaylist;
        if (s.type !== 'tv' || !list || !list.canNext || !list.canNext() || !list.get || !list.position || !list.next) return;
        var item = list.get()[list.position() + 1], n = item && item.timeline;
        if (!n || n.card !== s.key || !(+s.season > 0 && +s.episode > 0)) return;
        if ((+n.season === +s.season && +n.episode === +s.episode + 1) ||
            (+n.season === +s.season + 1 && +n.episode === 1 && (!s.card || !(s.card.seasons || []).some(function (part) {
                return +part.season_number === +s.season && +part.episode_count > +s.episode;
            })))) return item;
    }
    // Keep only identifiers. Lampa rebuilds the playlist and stream URL on the current server.
    var pendingFile = null;
    function savedFile(card, info) {
        if (!Lampa.Timeline || !Lampa.Timeline.link || !info) return;
        var link = Lampa.Timeline.link(card, info.season || 0, info.episode || 0);
        var list = Lampa.Storage.get('lc_files_' + watchKey(), []);
        if (!link || !Array.isArray(list)) return;
        return list.filter(function (file) {
            return file.key === link.card && file.season === (+info.season || 0) && file.episode === (+info.episode || 0) &&
                /^[a-f0-9]{40,64}$/i.test(file.hash) && file.file >= 0;
        })[0];
    }
    function rememberFiles(data, entries) {
        var t = data && data.timeline;
        if (!t || !t.card || !/^[a-f0-9]{40,64}$/i.test(data.torrent_hash) || !(+data.id >= 0)) return;
        var key = 'lc_files_' + watchKey(), records = Lampa.Storage.get(key, []);
        if (!Array.isArray(records)) records = [];
        var next = [data].concat(entries || []).filter(function (entry, i) {
            var n = entry && entry.timeline;
            return n && n.card === t.card && entry.torrent_hash === data.torrent_hash && +entry.id >= 0 &&
                (!i || (+n.season === +t.season && +n.episode === +t.episode + 1) || (+n.season === +t.season + 1 && +n.episode === 1));
        }).map(function (entry) {
            return {key:t.card, hash:data.torrent_hash, file:+entry.id, season:+entry.timeline.season || 0, episode:+entry.timeline.episode || 0};
        });
        Lampa.Storage.set(key, next.concat(records.filter(function (old) {
            return !next.some(function (n) { return old.key === n.key && old.season === n.season && old.episode === n.episode; });
        })).slice(0, 120));
    }
    function resumeFileEvent(e) {
        if (!e) return;
        if (e.type === 'list_close' || e.type === 'onenter' || e.type === 'onlong') pendingFile = null;
        if (e.type === 'onenter') rememberFiles(e.element, e.items);
        var request = pendingFile, file = e.element, t = file && file.timeline;
        if (!request || e.type !== 'render' || !t) return;
        var rec = request.rec;
        if (file.torrent_hash !== rec.hash || +file.id !== rec.file || t.card !== rec.key ||
            (+t.season || 0) !== rec.season || (+t.episode || 0) !== rec.episode) return;
        setTimeout(function () {
            if (request !== pendingFile) return;
            pendingFile = null;
            if (request.profile === watchKey() && request.expires >= Date.now() && Lampa.Controller.enabled().name === 'modal' &&
                $(e.item).closest('.modal').is(':visible')) $(e.item).trigger('hover:enter');
        }, 0);
    }
    function watchFiles() {
        if (!Lampa.Listener || !Lampa.Listener.follow) return;
        Lampa.Listener.follow('torrent_file', function (e) {
            if (!inCinemaContext()) return;
            resumeFileEvent(e);
            if (!e || !e.element || !e.item) return;
            var t = e.element.timeline, row = $(e.item);
            if (!t || !t.hash) return;
            function paint() {
                row.find('.lc-watch-mark').remove();
                var done = t.percent >= 100 || reachedEnd(t.time, t.duration, t.percent), left = Math.ceil((t.duration - t.time) / 60);
                row.toggleClass('lc-viewed', done);
                if (done || (left > 0 && t.time >= minimumWatch())) {
                    var label = $('<div class="lc-watch-mark"></div>').text(done ? '✓ Просмотрено' : 'Продолжить · ' + left + ' мин');
                    var title = row.find('.torrent-serial__body,.torrent-file__title').first();
                    title.append(label);
                }
            }
            if (e.type === 'render' || e.type === 'onfocus') paint();
            if (e.type !== 'onlong' || !e.menu) return;
            function mark(done, play) {
                t.percent = done ? 100 : 0;
                t.time = done ? t.duration || 0 : 0;
                Lampa.Timeline.update(t);
                if (t.card) {
                    saveWatch(t.card, null);
                    setCreditsCompleted(t.card, done && !t.episode);
                }
                if (e.element.viewed && (!done || t.duration) && Lampa.Storage.field && Lampa.Storage.field('torrserver_tracktimecode')) e.element.viewed(t.time);
                paint();
                Lampa.Controller.toggle('modal');
                if (play) row.trigger('hover:enter');
            }
            e.menu.forEach(function (entry) {
                if (entry.timeclear || entry.timefull) {
                    entry.title = entry.timefull ? 'Отметить просмотренным' : 'Сбросить прогресс';
                    entry.onSelect = function () { mark(!!entry.timefull, false); };
                }
            });
            e.menu.unshift({ title: 'Начать заново', onSelect: function () { mark(false, true); } });
        });
    }
    var externalRevision = 0, onExternalProgress;
    function setupCreditsTracking() {
        var player = Lampa.Player, video = Lampa.PlayerVideo, session, popup, pending, ctl = Lampa.Controller;
        if (!player || !player.listener || !player.listener.follow || !video || !video.listener || !video.listener.follow) return;
        watchFiles();
        function active() { return ctl && ctl.enabled && ctl.enabled().name; }
        function dismiss() {
            if (!popup) return;
            popup.remove(); popup = null;
            if (active() === 'lc_watch') ctl.toggle('player');
        }
        function prompt(s, label, action, next, skip) {
            if (!ctl || !ctl.add || !player.render || typeof $ !== 'function' || active() !== 'player') return false;
            popup = $('<div class="lc-watch-prompt"></div>');
            var accept = $('<div class="selector lc-watch-accept"></div>').text(label);
            if (next) {
                var t = next.timeline, caption = 'Сезон ' + t.season + ' · Серия ' + t.episode;
                var minutes = Math.round(((t.duration || 0) / 60) || next.runtime || 0);
                if (minutes) caption += ' · ' + minutes + ' мин';
                var art = next.thumbnail || next.img;
                if (art && !/img_broken/.test(art)) popup.append($('<img alt="">').attr('src', art));
                popup.append($('<small></small>').text(caption)).append($('<strong></strong>').text(next.fname || next.title || 'Следующая серия'));
                popup.append('<div class="lc-watch-count">Следующая серия через ' + s.delay + ' с</div>');
                accept.prepend('<svg class="lc-watch-ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9155" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="100 100"/></svg>');
            }
            if (skip && s.autoAt) popup.append('<div class="lc-watch-count">Пропуск через 4 с · Назад — отменить</div>');
            function cancel() {
                if (skip) {
                    if (s.autoAt && s.smart.mode===2) skipChoice(s,skip,false);
                    s.autoAt=0; s.intro=null;
                } else s.cancelled = true;
                dismiss();
            }
            var owner=popup;
            accept.on('hover:enter', function () {
                if (session === s && popup === owner && s.profile === watchKey()) { dismiss(); action(); }
            });
            popup.append(accept);
            if (next) popup.append($('<div class="selector">Остаться на титрах</div>').on('hover:enter', cancel));
            $(player.render()).append(popup);
            ctl.add('lc_watch', {
                toggle: function () { if (popup) { ctl.collectionSet(popup); ctl.collectionFocus(accept[0], popup); } },
                up: function () { if (popup) Navigator.focus(accept[0]); },
                down: function () { if (next && popup) Navigator.focus(popup.find('.selector').last()[0]); else cancel(); },
                left: cancel, right: cancel, back: cancel,
                gone: function () {
                    if (popup===owner) {
                        popup.remove(); popup=null;
                        if (skip) {s.intro=null; s.autoAt=0;} else s.cancelled=true;
                    }
                }
            });
            ctl.toggle('lc_watch');
            return true;
        }
        function complete(s) {
            if (s.done || s.profile !== watchKey()) return;
            s.done = true;
            var next = nextInPlaylist(s);
            var record = { season: s.season, episode: s.episode, done: true, at: Date.now() };
            if (next) record.next = { season: next.timeline.season, episode: next.timeline.episode };
            saveWatch(s.key, record);
            if (s.type === 'movie' || isFinalSeriesEpisode(s.card, s.season, s.episode)) setCreditsCompleted(s.key, true);
        }
        function finish() {
            var s = session;
            session = null;
            if (s && s.smart && s.smart.timer) clearTimeout(s.smart.timer);
            if (s && s.smart) s.smart.requests.forEach(function (xhr) {try {xhr.abort();} catch (ignore) {}});
            dismiss();
            if (s && !s.duration && !s.meta.time && s.profile === watchKey() && !watchState()[s.key]) saveWatch(s.key, {brief: true});
            if (!s || !s.duration || s.profile !== watchKey() || s.meta.stop_recording) return;
            if (s.current >= s.duration * s.threshold / 100) complete(s);
            if (!s.done && s.current < minimumWatch() && !watchState()[s.key]) saveWatch(s.key, {brief: true});
            if (s.done && s.meta.handler) {
                s.meta.percent = 100; s.meta.time = s.duration;
                s.meta.handler(100, s.duration, s.duration);
            }
        }
        // Give Cinema ownership of intro and credits only during internal player setup.
        function restoreSegments() {
            if (pending) pending.data.segments = pending.segments;
            pending = null;
        }
        player.listener.follow('create', function (event) {
            restoreSegments();
            var d = event && event.data, segments = d && d.segments;
            if (!segments || !Array.isArray(segments.skip) || !(segments.duration_ms > 0) || !d.timeline || !/(^|_)(tv|movie)_\d+$/.test(d.timeline.card) || d.tv || d.iptv || !inCinemaContext()) return;
            var copy = {}, length = segments.duration_ms / 1000;
            Object.keys(segments).forEach(function (key) { copy[key] = segments[key]; });
            copy.skip = segments.skip.filter(function (m) {
                var tag=m && skipKind(m);
                if (tag==='scene') return false;
                if (tag==='preview') return true;
                return !watchMarker(m, length);
            });
            pending = { data: d, segments: segments };
            d.segments = copy;
        });
        // Android returns ViMu results through Timeline.update, without video timeupdate.
        var external = null;
        player.listener.follow('external', function (data) {
            restoreSegments();
            external = null;
            var t = data && data.timeline;
            if (!t || !t.hash || !t.card || t.stop_recording || data.iptv || data.tv || !inCinemaContext()) return;
            var list = Array.isArray(data.playlist) ? data.playlist : [];
            rememberFiles(data, list);
            var entries = {};
            list.concat([data]).forEach(function (item) {
                var m = item && item.timeline;
                if (m && m.hash && m.card === t.card && !m.stop_recording) {
                    entries['h' + m.hash] = { season:m.season, episode:m.episode };
                }
            });
            var launch = external = {profile:watchKey(), key:t.card, entries:entries, card:data.card};
            try {companionStart(launch,data,list,function () {return launch===external;});} catch (ignore) {}
        });
        if (Lampa.Timeline && Lampa.Timeline.listener && Lampa.Timeline.listener.follow) {
            var applyProgress = function (event) {
                var e = event && event.data, x = external, r = e && e.road;
                if (!x || !r || x.profile !== watchKey() || (r.card && r.card !== x.key)) return;
                var m = x.entries['h' + e.hash];
                if (!m || (r.episode != null && +r.episode !== +m.episode) || (r.season != null && +r.season !== +m.season)) return;
                if ((r.time != null && !isFinite(+r.time)) || (r.duration != null && !isFinite(+r.duration)) ||
                    (r.percent != null && !isFinite(+r.percent))) return;
                var done = +r.percent >= 100 || reachedEnd(r.time, r.duration, r.percent);
                if (!done && !(+r.time > 0 && +r.duration > 0)) return;
                // Repeated Android callbacks for one position should not rebuild the home rows.
                var signature = JSON.stringify([e.hash, done, +r.time, +r.duration]);
                var now = Date.now();
                if (x.signature === signature && now >= x.received && now - x.received < 1500) return;
                x.signature = signature;
                x.received = now;
                var series = +m.episode > 0;
                var record = { season:m.season, episode:m.episode, done:done, at:Date.now() };
                if (!done) record.resume = {time:+r.time, duration:+r.duration};
                if (done && series) Object.keys(x.entries).some(function (key) {
                    var n = x.entries[key];
                    if (+n.season === +m.season && +n.episode === +m.episode + 1) {
                        record.next = n;
                        return true;
                    }
                });
                saveWatch(x.key, record);
                setCreditsCompleted(x.key, done && (!series || isFinalSeriesEpisode(x.card, m.season, m.episode)));
                externalRevision++;
                if (onExternalProgress) onExternalProgress();
            };
            Lampa.Timeline.listener.follow('update', applyProgress);
            function receiveCompanion() {
                var x=external;
                if (!x || !x.link || x.profile!==watchKey() || x.reading || (typeof document!=='undefined' && document.hidden)) return;
                x.reading=true;
                companionRequest({op:'read',id:x.link.id},function (r) {
                    x.reading=false;
                    if (!r || x!==external || x.profile!==watchKey()) return;
                    ['intro','recap'].forEach(function (kind) {
                        if (r.choice && typeof r.choice[kind]==='boolean') skipChoice(x.link,{type:kind},r.choice[kind]);
                    });
                    if (x.received || !(r.time>=1000 && r.duration>=r.time && r.duration<=86400000)) return;
                    applyProgress({data:{hash:x.hash,road:{card:x.key,time:r.time/1000,duration:r.duration/1000}}});
                });
            }
            if (typeof window!=='undefined' && window.addEventListener) {
                window.addEventListener('focus',receiveCompanion);
                window.addEventListener('pageshow',receiveCompanion);
                if (typeof document!=='undefined') document.addEventListener('visibilitychange',receiveCompanion);
            }
        }
        player.listener.follow('ready', restoreSegments);
        player.listener.follow('start', function (data) {
            external = null;
            finish();
            if (!data || data.iptv || data.tv || !inCinemaContext() || !data.timeline || data.timeline.stop_recording) return;
            rememberFiles(data, Lampa.PlayerPlaylist && Lampa.PlayerPlaylist.get && Lampa.PlayerPlaylist.get());
            var meta = data.timeline, match = String(meta.card).match(/(?:^|_)(movie|tv)_\d+$/);
            if (!match) return;
            var segments = pending && pending.data === data ? pending.segments : data.segments;
            var s = session = { threshold: watchedPercent(), minimum: minimumWatch(), delay: cinemaNumber('lc_next_delay', 10, [5, 10, 15, 20]), key: meta.card, profile: watchKey(), type: match[1], meta: meta, card: data.card, season: meta.season, episode: meta.episode, segments: segments, seen: [] };
            var stack = Lampa.Activity && Lampa.Activity.all ? Lampa.Activity.all() : [];
            for (var i = stack.length - 1; i >= 0 && !s.card; i--) {
                var card = stack[i] && (stack[i].card || stack[i].movie);
                var linked = card && Lampa.Timeline.link(card, s.season, s.episode);
                if (linked && linked.card === s.key) s.card = card;
            }
            s.smart=skipState();
            if (meta.time > 10 && meta.percent < watchedPercent() && Lampa.Storage.field && Lampa.Storage.field('player_timecode') !== 'again') {
                meta.time = Math.max(0, meta.time - 5);
            }
        });
        player.listener.follow('destroy', function () { restoreSegments(); finish(); });
        video.listener.follow('ended', function () { if (session && session.duration) { complete(session); dismiss(); } });
        video.listener.follow('timeupdate', function (event) {
            var s = session, duration = Number(event && event.duration), current = Number(event && event.current);
            if (!s || !isFinite(duration) || duration <= 0 || !isFinite(current) || current < 0 || s.meta.waiting_for_user || s.meta.stop_recording || s.profile !== watchKey()) return;
            var media = typeof video.video === 'function' && video.video();
            if (media && (media.seeking || Math.abs(media.currentTime - current) > 2)) return;
            var jumped=s.autoAt && (current<s.current-0.25 || current-s.current>2.5);
            s.current = current; s.duration = duration;
            if (!s.smart.started) {
                s.smart.started=true;
                skipLoad(s,function () {return session===s;});
            }
            skipUpdate(s,media);
            if (s.autoAt && (jumped || !s.smart.marks.some(function (m) {
                return m.trusted && m.type===s.intro.type && m.start===s.intro.start && m.end===s.intro.end;
            }))) {
                s.autoAt=0; s.intro=null; dismiss();
            }
            if (s.intro && (current<s.intro.start || current>=s.intro.end)) {dismiss();s.intro=null;s.autoAt=0;}
            if (s.intro && s.autoAt && popup && active()==='lc_watch') {
                var remaining=Math.max(0,Math.ceil(s.autoAt-current));
                if (remaining!==s.left) {
                    s.left=remaining;
                    popup.find('.lc-watch-count').text('Пропуск через '+remaining+' с · Назад — отменить');
                }
                if (!remaining) {
                    var automatic=s.intro;
                    s.intro=null; s.autoAt=0; dismiss();
                    if (current<automatic.end-1 && (!media || !media.paused)) video.to(automatic.end);
                }
            }
            if (!s.intro && s.smart.mode && typeof video.to==='function') {
                s.smart.marks.some(function (m) {
                    if (current<m.start || current>=m.end-1 || (m.type==='recap' && !s.smart.recap)) return false;
                    if (s.seen.indexOf(m.type)>=0) return false;
                    var label=m.type==='recap'?'Пропустить повтор':'Пропустить заставку';
                    if (m.source==='subs') label+=' · по субтитрам';
                    var auto=s.type==='tv' && !s.smart.waiting && m.trusted && (s.smart.mode===3 || (s.smart.mode===2 && skipChoice(s,m)));
                    s.autoAt=auto && m.end-current>5 ? current+4 : 0;
                    s.left=4;
                    if (!prompt(s,label,function () {
                        if (s.intro!==m || s.current<m.start || s.current>=m.end || (media && media.seeking)) return;
                        s.intro=null;s.autoAt=0;
                        if (s.type==='tv' && m.trusted && s.smart.mode===2) skipChoice(s,m,true);
                        video.to(m.end);
                    },null,m)) {s.autoAt=0;return false;}
                    s.intro=m;s.seen.push(m.type);return true;
                });
            }
            if (!s.started && current >= s.minimum && !s.done) {
                s.started = true;
                saveWatch(s.key, null);
                if (creditsCompleted()[s.key]) setCreditsCompleted(s.key, false);
            }
            var protectedScene=s.smart.protect && (s.smart.scene || s.smart.waiting);
            if (s.type === 'tv' && !s.smart.waiting && !s.offered && !s.done && (!s.tail || protectedScene) && current >= duration * s.threshold / 100) {
                var manual = nextInPlaylist(s);
                if (manual && prompt(s, 'Следующая серия', function () {
                    if (nextInPlaylist(s) === manual) { complete(s); Lampa.PlayerPlaylist.next(); }
                })) s.offered = true;
            }
            if (s.offered && !s.counting && current < duration * s.threshold / 100) {dismiss();s.offered=false;}
            if (protectedScene) {
                if (s.counting) {s.cancelled=true; s.counting=false; dismiss();}
                return;
            }
            if (!s.tail || current < +s.tail.start) {
                if (s.counting) { s.cancelled = true; dismiss(); }
                if (s.done && s.tail && current + 2 < +s.tail.start) {
                    s.done = false; saveWatch(s.key, null); setCreditsCompleted(s.key, false);
                }
                return;
            }
            complete(s);
            if (s.type !== 'tv' || s.cancelled) return;
            var next = nextInPlaylist(s);
            if (!next) { dismiss(); return; }
            function advance() {
                if (session === s && s.profile===watchKey() && !s.cancelled && !(s.smart.protect && s.smart.scene) && nextInPlaylist(s) === next) {
                    s.cancelled = true; dismiss(); Lampa.PlayerPlaylist.next();
                }
            }
            if (!s.counting) {
                if (!prompt(s, 'Смотреть сейчас', advance, next)) return;
                s.counting = true; s.since = current; s.target = next;
            }
            if (!popup || s.target !== next || active() !== 'lc_watch') { dismiss(); s.cancelled = true; return; }
            var left = Math.min(s.delay, Math.max(0, s.delay - (current - s.since)));
            popup.find('.lc-watch-count').text('Следующая серия через ' + Math.ceil(left) + ' с');
            popup.find('.lc-watch-ring circle').attr('stroke-dasharray', left * 100 / s.delay + ' 100');
            if (!left) setTimeout(advance, 0);
        });
    }
    function watchMarker(m, duration) {
        if (!m || !(+m.start >= 0 && +m.end > +m.start && +m.end <= duration + 2)) return '';
        if (+m.start >= Math.max(30, duration * .55) && +m.end >= duration - 15) return 'tail';
        return +m.start < duration * .45 && +m.end < duration * .55 ? 'intro' : '';
    }

    var showCache = {};
    function watchInfo(card, info, records, completed) {
        var link = Lampa.Timeline && Lampa.Timeline.link && Lampa.Timeline.link(card, 0, 0);
        var id = link && link.card, record = records[id], series = kind(card, 'movie') === 'tv';
        if (record && (record.hidden || (record.brief && !info.time && !info.progress))) return null;
        if (record && record.resume && (!info.updated || info.updated <= record.at)) {
            info.time = record.resume.time;
            info.duration = record.resume.duration;
            info.progress = Math.min(100, 100 * info.time / info.duration);
            if (series) { info.season = record.season; info.episode = record.episode; }
        }
        if (record && record.done && record.next && info.time < minimumWatch() && info.progress < 100 &&
            +record.next.season === +info.season && +record.next.episode === +info.episode) {
            return { season: info.season, episode: info.episode, progress: 0, time: 0, duration: 0, next: true };
        }
        if (record && record.done && (!info.updated || info.updated <= record.at + 2000)) {
            info.season = record.season; info.episode = record.episode; info.progress = 100;
        } else record = null;
        if (reachedEnd(info.time, info.duration, info.progress)) info.progress = 100;
        if (info.progress < 100 && info.time < minimumWatch() && (info.time || info.duration || info.updated)) return null;
        if (continueIsComplete(card, info, completed)) return null;
        if (!series || info.progress < 100) return info;
        var next = record && record.next || episodeAfter(showCache[id] && showCache[id].data || card, info);
        if (!next || next.waiting) return null;
        return { season: next.season, episode: next.episode, progress: 0, time: 0, duration: 0, next: true };
    }
    function openCard(card, type) {
        if (!card || !card.id) return;
        Lampa.Activity.push({ component: 'full', id: card.id, method: kind(card, type), source: card.source || 'tmdb', card: card, cinema_origin: true });
    }

    function openCollection(row) {
        Lampa.Activity.push({ component: ID, title: row.title, cinema_page: 'browse', cinema_path: row.path, cinema_type: row.type, cinema_masterpieces: !!row.masterpieces, page: 1 });
    }

