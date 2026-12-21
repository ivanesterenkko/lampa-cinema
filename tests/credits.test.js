'use strict';

var assert = require('node:assert');
var fs = require('node:fs');
var path = require('node:path');
var vm = require('node:vm');
var playerEvents = {}, videoEvents = {}, saved = {}, stack = [], nextCalls = 0, items = [], position = 0, profile = 'file_view_1', scheduled = [], cinemaActive = true;
var externalUpdate;
var Lampa = {
    Storage: {
        get: function (key, fallback) { return Object.prototype.hasOwnProperty.call(saved, key) ? saved[key] : fallback; },
        set: function (key, value) { saved[key] = value; }
    },
    Timeline: {
        listener: {follow: function (name, cb) { externalUpdate = cb; }},
        filename: function () { return profile; },
        link: function (card, season, episode) { return { card: (card.name ? 'tv_' : 'movie_') + card.id, season: season, episode: episode }; }
    },
    Activity: { all: function () { return stack; } },
    Player: { listener: { follow: function (name, fn) { playerEvents[name] = fn; } } },
    PlayerVideo: { listener: { follow: function (name, fn) { videoEvents[name] = fn; } } },
    PlayerPlaylist: {
        canNext: function () { return position + 1 < items.length; },
        get: function () { return items; },
        position: function () { return position; },
        next: function () { nextCalls++; }
    }
};
var mode = 'player', controller, widgets = [];
function widget() {
    var w = { prepend: function () { return w; }, attr: function () { return w; }, append: function () { return w; }, on: function (name, action) { w.enter = action; return w; },
        text: function (v) { w.label = v; return w; }, remove: function () {}, find: widget, css: function () {} };
    widgets.push(w);
    return w;
}
Lampa.Player.render = widget;
Lampa.Controller = {
    enabled: function () { return {name: mode}; },
    add: function (id, value) { controller = value; },
    toggle: function (id) { mode = id; }
};
var context = {
    $: widget,
    Lampa: Lampa,
    kind: function (card) { return card.name ? 'tv' : 'movie'; },
    inCinemaContext: function () { return cinemaActive; },
    setTimeout: function (fn) { scheduled.push(fn); },
    image: function (value) { return value; },
    ID: 'test'
};
var source = fs.readFileSync(path.join(__dirname, '..', 'src', '04-smart-skip.js'), 'utf8') + '\n' + fs.readFileSync(path.join(__dirname, '..', 'src', '04-history.js'), 'utf8');
vm.runInNewContext(source + '\nthis.setupCreditsTracking = setupCreditsTracking; this.continueIsComplete = continueIsComplete;', context);
context.setupCreditsTracking();
function start(meta, segments) { playerEvents.start({ timeline: meta, segments: segments }); }
function frame(current, duration) { videoEvents.timeupdate({ current: current, duration: duration }); }
assert.equal(context.episodeAfter({seasons:[null,{season_number:1,episode_count:10}]},{season:1,episode:4}).episode,5);
assert.equal(context.episodeAfter({seasons:2},{season:1,episode:4}),null);
var markers = { duration_ms: 6000000, skip: [{ start: 30, end: 90 }, { start: 5700, end: 6000 }] };
var movie = { id: 1, title: 'Movie' };
stack = [{ card: movie }];
cinemaActive = false;
start({ card: 'movie_1' }, markers); frame(5700, 6000);
assert.equal(saved.lc_completed_credits_file_view_1, undefined, 'playback outside Cinema is not changed');
cinemaActive = true;
start({ card: 'movie_1' }); frame(5399, 6000);
assert.equal(saved.lc_completed_credits_file_view_1, undefined, 'no marker means credits are not guessed');
start({ card: 'movie_1' }, markers); frame(5700, 6500);
assert.equal(saved.lc_completed_credits_file_view_1, undefined, 'mismatched video duration does not use another release’s marker');
start({ card: 'movie_1' }, markers); frame(5699, 6000);
assert.equal(saved.lc_completed_credits_file_view_1, undefined, 'movie stays active before credits');
frame(5700, 6000);
assert.ok(saved.lc_completed_credits_file_view_1.movie_1, 'reaching a verified credit segment completes the movie');
assert.equal(context.continueIsComplete(movie, { progress: 95 }, saved.lc_completed_credits_file_view_1), true, 'explicitly completed movies leave continue watching');
start({ card: 'movie_1' }); frame(61, 6000);
assert.equal(saved.lc_completed_credits_file_view_1.movie_1, undefined, 'starting playback again allows the movie to reappear');
assert.equal(context.continueIsComplete(movie, { progress: 100 }, {}), true, 'a movie that reached the actual end is complete');
assert.equal(context.continueIsComplete(movie, { progress: 99 }, {}), false, 'a movie is not completed by an approximate percentage');
var series = { id: 2, name: 'Series' };
stack = [{ card: series }];
items = [{ timeline: { card: 'tv_2', season: 1, episode: 1 } }, { timeline: { card: 'tv_2', season: 1, episode: 2 } }]; position = 0;
start({ card: 'tv_2', season: 1, episode: 1 }, markers); frame(5700, 6000); frame(5709, 6000);
assert.equal(mode, 'lc_watch');
assert.equal(scheduled.length, 0);
frame(5710, 6000);
assert.equal(nextCalls, 0, 'episode change waits for the current video event to finish');
scheduled.shift()();
assert.equal(nextCalls, 1, 'verified credits advance exactly once to the next episode');
assert.equal(context.continueIsComplete(series, { progress: 100, season: 1, episode: 1 }, {}), false, 'one completed episode does not hide a series');
start({ card: 'tv_2', season: 1, episode: 1 }, markers); frame(5700, 6000);
controller.back(); frame(5711, 6000);
assert.equal(scheduled.length, 0, 'cancel prevents an automatic transition');
start({ card: 'tv_2', season: 1, episode: 1 }, markers); frame(5700, 6000); frame(5710, 6000);
playerEvents.destroy(); scheduled.shift()();
assert.equal(nextCalls, 1, 'closing the player cancels a pending episode change');
items = [{ timeline: { card: 'tv_2', season: 1, episode: 1 } }, { timeline: { card: 'tv_2', season: 1, episode: 4 } }];
start({ card: 'tv_2', season: 1, episode: 1 }, markers); frame(5700, 6000);
assert.equal(nextCalls, 1, 'nonconsecutive playlist entries are not skipped to');
assert.equal(saved.lc_completed_credits_file_view_1.tv_2, undefined, 'an unconfirmed last episode does not hide the series');
series.status = 'Ended'; series.last_episode_to_air = { season_number: 1, episode_number: 2 };
items = [{ timeline: { card: 'tv_2', season: 1, episode: 2 } }]; position = 0;
start({ card: 'tv_2', season: 1, episode: 2 }, markers); frame(5700, 6000);
assert.ok(saved.lc_completed_credits_file_view_1.tv_2, 'verified credits in the final episode complete the series');
assert.equal(context.continueIsComplete(series, { progress: 100, season: 1, episode: 2 }, {}), true, 'a confirmed final episode at the actual end completes the series');
profile = 'file_view_2';
assert.equal(context.continueIsComplete(movie, { progress: 0 }, Lampa.Storage.get('lc_completed_credits_' + profile, {})), false, 'completion belongs to the current profile');


start({card:'movie_9'}); frame(5400,6000);
assert.ok(!context.creditsCompleted().movie_9);
playerEvents.destroy();
assert.ok(context.creditsCompleted().movie_9, '90 percent completes only on exit');
assert.equal(context.watchInfo(movie,{progress:1,time:40,duration:6000},{},{}),null);
assert.equal(context.watchInfo(movie,{progress:20,time:1200},{movie_1:{hidden:true}},{}),null);
var seasonInfo = {season:1,episode:2,progress:100};
assert.ok(context.episodeAfter(series,seasonInfo).waiting);
series.seasons = [{season_number:1,episode_count:2}];
series.last_episode_to_air = {season_number:2,episode_number:1};
assert.equal(context.episodeAfter(series,seasonInfo).season,2);
assert.equal(context.episodeAfter(series,seasonInfo).episode,1);

var nextRecord = {tv_2:{season:1, episode:2, at:100, done:true, next:{season:2, episode:1}}};
var brief = context.watchInfo(series, {season:2,episode:1,progress:1,time:25,updated:25100},nextRecord,{});
assert.ok(brief.next && brief.episode === 1 && brief.season === 2);
assert.equal(context.watchInfo(series,{season:2,episode:1,progress:1,time:25,updated:25100},{},{}),null);
var resumed = {card:'movie_10',time:150,percent:45};
Lampa.Storage.field = function () { return 'continue'; };
start(resumed);
assert.equal(resumed.time,145);
var withSegments = {timeline:{card:'movie_11'},segments:markers};
playerEvents.create({data:withSegments});
assert.equal(withSegments.segments.skip.length,0);
playerEvents.ready();
assert.strictEqual(withSegments.segments,markers);
var file = {id:4, torrent_hash:'a'.repeat(40), url:'private', timeline:{card:'tv_2',season:1,episode:2}};
context.rememberFiles(file, [
    {id:5,torrent_hash:file.torrent_hash,timeline:{card:'tv_2',season:1,episode:3}},
    {id:6,torrent_hash:file.torrent_hash,timeline:{card:'tv_2',season:1,episode:4}}
]);
var selected = context.savedFile(series,{season:1,episode:2});
assert.equal(selected.file,4);
assert.ok(!JSON.stringify(selected).includes('private'));
assert.equal(context.savedFile(series,{season:1,episode:3}).file,5);
assert.equal(context.savedFile(series,{season:1,episode:4}),undefined);
assert.equal(context.savedFile(series,{season:2,episode:2}),undefined);
profile = 'file_view_3';
assert.equal(context.savedFile(series,{season:1,episode:2}),undefined);
console.log('Credits test passed: markers, countdown, cancellation, resume, profile and seasons.');
var ext = {card:'tv_2',hash:'ext',season:1,episode:2};
playerEvents.external({timeline:ext,playlist:[{timeline:{card:'tv_2',hash:'next',season:1,episode:3}}]});
playerEvents.destroy();
function returned(hash,time) { externalUpdate({data:{hash:hash,road:{card:'tv_2',time:time,duration:1000,percent:time/10}}}); }
returned('other',999);
assert.equal(context.watchState().tv_2,undefined);
returned('ext',950);
assert.equal(context.watchState().tv_2.next.episode,3);
returned('ext',330);
assert.equal(context.watchState().tv_2.done,false);
profile='file_view_4';
returned('ext',1000);
assert.equal(context.watchState().tv_2,undefined);
var changes = 0;
context.onExternalProgress = function () { changes++; };
playerEvents.external({timeline:{card:'movie_1',hash:'resume45'}});
playerEvents.destroy();
function movieResult(seconds) {
    externalUpdate({data:{hash:'resume45',road:{card:'movie_1',time:seconds,duration:5400,percent:seconds/54}}});
    return context.watchInfo(movie,{time:2700, duration:5400, progress:50, updated:1},context.watchState(),context.creditsCompleted());
}
assert.equal(context.continueCaption(movieResult(2700)), 'Осталось 45 мин');
assert.equal(context.continueCaption(movieResult(4800)), 'Осталось 10 мин');
assert.equal(movieResult(5200), null, 'credits override cached 45 minutes');
assert.equal(changes,3);
movieResult(5200);
movieResult(Infinity);
assert.equal(changes,3,'duplicate and malformed player updates do not refresh the home screen');
assert.ok(movieResult(4859));
assert.equal(movieResult(4860), null);
saved.lc_finished_percent = 95;
assert.ok(movieResult(4860), '90% is resumable with 95% threshold');
assert.equal(movieResult(5130), null);
assert.equal(context.reachedEnd(0,0,94),false);
assert.equal(context.reachedEnd(0,0,95),true);
saved.lc_finished_percent = -1;
assert.equal(context.watchedPercent(),90);
delete saved.lc_finished_percent;
saved[profile] = {first:{card:'tv_2',season:1,episode:1},second:{card:'tv_2',season:1,episode:2}};
var manualResult;
Lampa.Timeline.update = function (v) { manualResult = v; };
assert.ok(context.markWatched({id:2,name:"Ongoing"},{season:1,episode:2,duration:1800}));
assert.equal(manualResult.hash,'second');
assert.equal(manualResult.percent,100);
assert.ok(!context.creditsCompleted().tv_2);

// Smart Skip runs only inside Cinema, using media time rather than a wall-clock timer.
(function smartSkipTests() {
    var seeks=[], requests=[], track=null;
    context.window={XMLHttpRequest:function () {
        var self=this;
        self.open=function (method,url) {self.url=url;};
        self.send=function () {requests.push(self);};
        self.abort=function () {self.aborted=true;self.onabort();};
        self.reply=function (value) {self.status=200;self.responseText=JSON.stringify(value);self.onload();};
    }};
    Lampa.PlayerVideo.to=function (n) {seeks.push(n);};
    Lampa.PlayerVideo.video=function () {return track;};
    var nativeMarks={duration_ms:1200000,skip:[{start:20,end:70,type:'intro'}]};
    function episode(n,marks) {
        playerEvents.destroy();mode='player';widgets=[];
        playerEvents.start({timeline:{card:'tv_90',season:1,episode:n},card:{id:90,name:'Test',imdb_id:'tt0903747'},segments:marks});
    }
    function advance() {for(var i=21;i<=25;i++) frame(i,1200);}
    function accept() {
        var key=widgets.filter(function (w) {return /Пропустить/.test(w.label);})[0];
        assert.ok(key);key.enter();
    }
    profile='skip-a';
    episode(1,nativeMarks);frame(20,1200);advance();assert.equal(seeks.length,0);
    accept();assert.deepEqual(seeks,[70]);
    episode(2,nativeMarks);frame(20,1200);advance();assert.deepEqual(seeks,[70,70]);
    episode(3,nativeMarks);frame(20,1200);controller.back();advance();
    episode(4,nativeMarks);frame(20,1200);advance();assert.equal(seeks.length,2,'Back forgets the preference');
    accept();profile='skip-b';
    episode(5,nativeMarks);frame(20,1200);advance();assert.equal(seeks.length,3,'separate profile');
    saved.lc_skip_mode=3;
    episode(6,nativeMarks);frame(20,1200);frame(40,1200);assert.equal(seeks.length,3,'a seek cancels auto');
    episode(7,nativeMarks);frame(20,1500);assert.equal(mode,'player','mismatched release');
    assert.equal(requests.length,0,'online sources require opt-in');
    track={textTracks:[{kind:'subtitles',mode:'showing',cues:[{startTime:1,endTime:20},{startTime:80,endTime:83},{startTime:85,endTime:88}]}]};
    episode(8);frame(20,1200);advance();assert.equal(seeks.length,3,'heuristics never seek automatically');
    accept();assert.equal(seeks.pop(),80);track=null;
    saved.lc_skip_online=true;
    episode(9);frame(0,1200);assert.equal(requests.length,3);
    var a={intro:[{start_ms:20000,end_ms:70000}]}, b=[{label:'Intro',start:21,end:70}];
    requests[0].reply(a);requests[1].reply({no_intro:true});requests[2].reply(b);
    frame(20,1200);advance();assert.equal(seeks.length,3,'conflicting databases');
    episode(10);frame(0,1200);
    requests[3].reply(a);requests[4].reply({});requests[5].reply(b);
    frame(20,1200);advance();assert.equal(seeks.length,4,'independent agreement');
    episode(10);frame(0,1200);assert.equal(requests.length,6,'episode cache');
    episode(11);frame(0,1200);episode(12);assert.ok(requests[6].aborted);
    requests[6].reply(a);saved.lc_skip_online=false;frame(20,1200);assert.equal(mode,'player');
    saved.lc_skip_mode=0;
    episode(13,nativeMarks);frame(20,1200);assert.equal(mode,'player');
    items=[{timeline:{card:'tv_90',season:1,episode:14}},{timeline:{card:'tv_90',season:1,episode:15}}];position=0;
    scheduled=[];episode(14,{duration_ms:1200000,skip:[{type:'credits',start:1100,end:1200},{type:'post_credits',start:1150,end:1170}]});
    frame(1100,1200);frame(1111,1200);assert.equal(scheduled.length,0,'post-credit scene prevents auto advance');
    playerEvents.destroy();
    console.log('Smart Skip passed: opt-in, trust, cache, cancellation, subtitles, profiles and post-credits.');
})();

(function companionTests() {
    var local={}, events={}, requests=[], linkedContext={Lampa:Lampa,ID:'test',inCinemaContext:function(){return true;},kind:context.kind,
        setTimeout:context.setTimeout,$:widget,window:{
            addEventListener:function(name,fn){events[name]=fn;},
            localStorage:{getItem:function(k){return local[k];},setItem:function(k,v){local[k]=v;},removeItem:function(k){delete local[k];}},
            XMLHttpRequest:function(){
                var self=this;
                self.open=function(method,url){self.url=url;};
                self.send=function(body){self.body=JSON.parse(body);requests.push(self);};
                self.reply=function(r){self.responseText=JSON.stringify(r);self.onload();};
            }
        }};
    vm.runInNewContext(source+'\nsetupCreditsTracking();',linkedContext);
    profile='companion1';saved.lc_skip_mode=2;saved.lc_skip_online=false;
    var now={card:'tv_2',hash:'ext',season:1,episode:2};
    var data={timeline:now,url:'https://private',segments:{duration_ms:1200000,skip:[
        {type:'intro',start:20,end:70},{type:'recap',start:0,end:15},{type:'credits',start:1100,end:1200},{type:'post_credits',start:1150,end:1170}
    ]},playlist:[{timeline:now},{timeline:{card:'tv_2',hash:'next',season:1,episode:3}}]};
    playerEvents.external(data);assert.equal(requests.length,0);
    linkedContext.companionLocal('key','test-key');
    playerEvents.external(data);
    var first=requests.shift(), b=first.body;
    assert.equal(first.url,'http://127.0.0.1:37941/v1');
    assert.equal(b.op,'start');assert.equal(b.marks.length,2);assert.equal(b.next,false);
    assert.equal(b.marks[0].b,70000);assert.equal(b.marks[0].trusted,true);
    assert.ok(!JSON.stringify(b).includes('private'));
    first.reply({ok:true});
    events.focus();var read=requests.shift();assert.equal(read.body.id,b.id);
    read.reply({ok:true,time:1100000,duration:1200000,choice:{intro:true}});
    assert.equal(linkedContext.watchState().tv_2.next.episode,3);
    data.segments.skip.pop();
    playerEvents.external(data);b=requests.shift().body;
    assert.equal(b.marks[0].remember,true);assert.equal(b.next,true);
    events.focus();profile='companion2';
    requests.shift().reply({ok:true,time:450000,duration:1200000});
    assert.equal(linkedContext.watchState().tv_2,undefined);
    playerEvents.external(data);requests.shift();events.focus();
    returned('ext',330);
    requests.shift().reply({ok:true,time:1100000,duration:1200000});
    assert.equal(linkedContext.watchState().tv_2.resume.time,330);
    linkedContext.companionLocal('key',null);
    playerEvents.external(data);events.focus();assert.equal(requests.length,0);
    console.log('Companion passed: opt-in, private payload, marks, post-credits, profile, fallback, unlink.');
})();
