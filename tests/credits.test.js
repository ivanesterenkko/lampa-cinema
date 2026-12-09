'use strict';

var assert = require('node:assert');
var fs = require('node:fs');
var path = require('node:path');
var vm = require('node:vm');
var playerEvents = {}, videoEvents = {}, saved = {}, stack = [], nextCalls = 0, items = [], position = 0, profile = 'file_view_1', scheduled = [], cinemaActive = true;
var Lampa = {
    Storage: {
        get: function (key, fallback) { return Object.prototype.hasOwnProperty.call(saved, key) ? saved[key] : fallback; },
        set: function (key, value) { saved[key] = value; }
    },
    Timeline: {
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
var context = {
    Lampa: Lampa,
    kind: function (card) { return card.name ? 'tv' : 'movie'; },
    inCinemaContext: function () { return cinemaActive; },
    setTimeout: function (fn) { scheduled.push(fn); },
    image: function (value) { return value; },
    ID: 'test'
};
var source = fs.readFileSync(path.join(__dirname, '..', 'src', '04-history.js'), 'utf8');
vm.runInNewContext(source + '\nthis.setupCreditsTracking = setupCreditsTracking; this.continueIsComplete = continueIsComplete;', context);
context.setupCreditsTracking();
function start(meta, segments) { playerEvents.start({ timeline: meta, segments: segments }); }
function frame(current, duration) { videoEvents.timeupdate({ current: current, duration: duration }); }
var markers = { duration_ms: 6000000, skip: [{ start: 30, end: 90 }, { start: 5700, end: 6000 }] };
var movie = { id: 1, title: 'Movie' };
stack = [{ card: movie }];
cinemaActive = false;
start({ card: 'movie_1' }, markers); frame(5700, 6000);
assert.equal(saved.lc_completed_credits_file_view_1, undefined, 'playback outside Cinema is not changed');
cinemaActive = true;
start({ card: 'movie_1' }); frame(5999, 6000);
assert.equal(saved.lc_completed_credits_file_view_1, undefined, 'no marker means credits are not guessed');
start({ card: 'movie_1' }, markers); frame(5700, 6200);
assert.equal(saved.lc_completed_credits_file_view_1, undefined, 'mismatched video duration does not use another release’s marker');
start({ card: 'movie_1' }, markers); frame(5699, 6000);
assert.equal(saved.lc_completed_credits_file_view_1, undefined, 'movie stays active before credits');
frame(5700, 6000);
assert.ok(saved.lc_completed_credits_file_view_1.movie_1, 'reaching a verified credit segment completes the movie');
assert.equal(context.continueIsComplete(movie, { progress: 95 }, saved.lc_completed_credits_file_view_1), true, 'explicitly completed movies leave continue watching');
start({ card: 'movie_1' });
assert.equal(saved.lc_completed_credits_file_view_1.movie_1, undefined, 'starting playback again allows the movie to reappear');
assert.equal(context.continueIsComplete(movie, { progress: 100 }, {}), true, 'a movie that reached the actual end is complete');
assert.equal(context.continueIsComplete(movie, { progress: 99 }, {}), false, 'a movie is not completed by an approximate percentage');
var series = { id: 2, name: 'Series' };
stack = [{ card: series }];
items = [{ timeline: { card: 'tv_2', season: 1, episode: 1 } }, { timeline: { card: 'tv_2', season: 1, episode: 2 } }]; position = 0;
start({ card: 'tv_2', season: 1, episode: 1 }, markers); frame(5700, 6000); frame(5701, 6000);
assert.equal(nextCalls, 0, 'episode change waits for the current video event to finish');
scheduled.shift()();
assert.equal(nextCalls, 1, 'verified credits advance exactly once to the next episode');
assert.equal(context.continueIsComplete(series, { progress: 100, season: 1, episode: 1 }, {}), false, 'one completed episode does not hide a series');
start({ card: 'tv_2', season: 1, episode: 1 }, markers); frame(5700, 6000);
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
console.log('Credits test passed: reliable markers, next episode, completion and profile isolation.');
