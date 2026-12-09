'use strict';

var assert = require('node:assert');
var fs = require('node:fs');
var vm = require('node:vm');
var path = require('node:path');

function Fake(markup) {
    this.markup = markup || '';
    this.length = 1;
    this[0] = { offsetParent: {}, offsetLeft: 0, offsetWidth: 100, clientWidth: 500, scrollLeft: 0 };
    this[0].listeners = {};
    this[0].addEventListener = function (name, fn) { this.listeners[name] = fn; };
    this[0].removeEventListener = function (name) { delete this.listeners[name]; };
    this[0].contains = function () { return true; };
    this.events = {};
    this.children = [];
    this.elements = {};
}
Fake.prototype.eq = function () { return this; };
Fake.prototype.append = function (x) { this.children.push(x); return this; };
Fake.prototype.prepend = function (x) { this.children.unshift(x); return this; };
Fake.prototype.after = function (x) { this.afterItem = x; return this; };
Fake.prototype.empty = function () { this.children = []; return this; };
Fake.prototype.remove = function () { return this; };
Fake.prototype.addClass = function () { return this; };
Fake.prototype.removeClass = function () { return this; };
Fake.prototype.toggleClass = function (name, value) { this.classes = this.classes || {}; this.classes[name] = value; return this; };
Fake.prototype.css = function (key, value) { this.styles = this.styles || {}; if (typeof key === 'object') Object.assign(this.styles, key); else if (value !== undefined) this.styles[key] = value; return this; };
Fake.prototype.html = function (x) { this.value = x; return this; };
Fake.prototype.attr = function (x, value) { if (value !== undefined) { this.attributes = this.attributes || {}; this.attributes[x] = value; return this; } return this.attributes && this.attributes[x]; };
Fake.prototype.text = function (x) { if (x !== undefined) this.value = x; return this.value; };
Fake.prototype.val = function (x) { if (x !== undefined) { this.value = x; return this; } return this.value; };
Fake.prototype.on = function (name, fn) { this.events[name] = fn; return this; };
Fake.prototype.trigger = function (name) { if (this.events[name]) this.events[name].call(this[0]); };
Fake.prototype.each = function (fn) {
    (this.items || []).forEach(function (item, i) { fn.call(item, i, item); });
    return this;
};
Fake.prototype.find = function (name) {
    if (name.indexOf('[data-action=') === 0) {
        var result = new Fake();
        result.length = this.children.length ? 1 : 0;
        return result;
    }
    if (!this.elements[name]) {
        this.elements[name] = new Fake();
        if (name === '.lc-nav__item') this.elements[name].items = ['home', 'search', 'categories', 'movie', 'tv', 'favorite', 'settings'].map(function (page) {
            var item = new Fake(); item.attributes = { 'data-page': page }; return item;
        });
    }
    return this.elements[name];
};

var head = new Fake();
var menu = new Fake();
var body = new Fake();
function $(arg) {
    if (arg instanceof Fake) return arg;
    if (arg === 'head') return head;
    if (arg === 'body') return body;
    if (arg === '.menu .menu__list') return menu;
    return new Fake(typeof arg === 'string' ? arg : '');
}

var requests = [];
var pushed = [];
var replaced = [];
var components = {};
var listeners = {};
var controllerListeners = {};
var toggles = [];
var active;
var controls;
var scrollOptions;
var lastScrollUpdate;
var lastCollectionFocus;
var lastNavigationFocus;
var keyboardListener, intervalCallback;
function Scroll(options) { this.root = new Fake(); scrollOptions = options; }
Scroll.prototype.render = function () { return this.root; };
Scroll.prototype.append = function (value) { this.root.append(value); };
Scroll.prototype.minus = function () {};
Scroll.prototype.update = function (element, center) { lastScrollUpdate = { element: element, center: center }; };
Scroll.prototype.clear = function () { this.root.empty(); };
Scroll.prototype.destroy = function () {};
var Lampa = {
    Listener: { follow: function (name, callback) { listeners[name] = callback; } },
    Component: { add: function (id, constructor) { components[id] = constructor; } },
    Manifest: {},
    Scroll: Scroll,
    Api: {
        full: function (params) { return context.window.lampa_settings.dcma.some(function (entry) { return entry.id === params.id && entry.cat === params.method; }); },
        img: function (value) { return 'https://images.example/' + value; },
        sources: { tmdb: { get: function (url, params, success) {
            if (/\/images$/.test(url)) { success({ logos: [] }); return; }
            requests.push(url);
            var ids = { 'movie/popular': 17, 'trending/all/day': 100, 'movie/now_playing': 200, 'tv/popular': 300, 'discover/movie': 400, 'movie/upcoming': 500 };
            var id = ids[url] || 17;
            success({ results: [
                { id: id, title: 'Test film', poster_path: '/poster.jpg', backdrop_path: '/backdrop.jpg', release_date: '2025-01-01', vote_average: 8.7, vote_count: 300 },
                { id: id + 1, title: 'Second film', poster_path: '/poster2.jpg', backdrop_path: '/backdrop2.jpg', release_date: '2024-01-01', vote_average: 8.6, vote_count: 300 }
            ] });
        } } }
    },
    Activity: { push: function (item) { pushed.push(item); }, replace: function (item, clear) { replaced.push({ item: item, clear: clear }); }, active: function () { return active === null ? undefined : { activity: active }; }, backward: function () {} },
    Controller: { listener: { follow: function (name, callback) { controllerListeners[name] = callback; } }, add: function (name, object) { controls = object; }, toggle: function (name) { toggles.push(name); }, collectionSet: function () {}, collectionFocus: function (item) { lastCollectionFocus = item; } }
};
var context = {
    Lampa: Lampa, $: $, document: { getElementById: function () { return null; }, body: { classList: { contains: function (name) { return !!(body.classes && body.classes[name]); } } } },
    window: { appready: true, Lampa: Lampa, console: console, lampa_settings: { dcma: [{ cat: 'tv', id: 123 }, { cat: 'movie', id: 456 }] }, addEventListener: function (name, fn) { if (name === 'keydown') keyboardListener = fn; }, removeEventListener: function (name, fn) { if (keyboardListener === fn) keyboardListener = null; } }, console: console,
    Navigator: { focus: function (item) { lastNavigationFocus = item; } },
    setTimeout: function (fn, delay) { if (delay < 12000) fn(); return 1; }, clearTimeout: function () {}, setInterval: function (fn) { intervalCallback = fn; return 1; }, clearInterval: function () { intervalCallback = null; }
};
var source = fs.readFileSync(path.join(__dirname, '..', 'lampa-cinema.js'), 'utf8');
var ratingSource = source.match(/function ratingBadge\(card\) \{[\s\S]*?\n    \}/);
var ratingBadge = vm.runInNewContext('(' + ratingSource[0] + ')');
[[0, 'low'], [5.9, 'low'], [6, 'neutral'], [7.4, 'neutral'], [7.5, 'good'], [8.4, 'good'], [8.5, 'gold'], [10, 'gold']].forEach(function (test) {
    assert.ok(ratingBadge({ vote_average: test[0], vote_count: 1 }).indexOf('lc-rating--' + test[1]) >= 0, 'rating threshold ' + test[0]);
});
assert.ok(ratingBadge({ vote_average: 7.49, vote_count: 1 }).indexOf('lc-rating--good') >= 0, 'color matches the rounded score shown on screen');
assert.ok(ratingBadge({ vote_average: 8.5, vote_count: 1 }).indexOf('lc-rating__star') >= 0, 'gold ratings display a star');
assert.equal(ratingBadge({ vote_average: 8.4, vote_count: 1 }).indexOf('lc-rating__star'), -1, 'other ratings do not display a star');
[{}, { vote_average: null }, { vote_average: '' }, { vote_average: 0 }, { vote_average: 8, vote_count: 0 }, { vote_average: 11 }].forEach(function (card) { assert.equal(ratingBadge(card), '', 'missing or invalid score is hidden'); });
vm.runInNewContext(source, context);
vm.runInNewContext(source, context);
assert.equal(menu.children.length, 1, 'repeated loading does not duplicate the menu');
assert.equal(Lampa.Manifest.plugins.version, '4.13.0');
context.window.lampa_settings.lgbt = { '123_tv': true };
assert.equal(context.window.lampa_settings.lgbt, undefined, 'LGBT list cannot re-enable the Lampa card filter');
var restrictions = context.window.lampa_settings.dcma;
assert.equal(Lampa.Api.full({ id: 123, method: 'tv', cinema_origin: true }), false, 'Cinema card lookup passes the local list check');
assert.strictEqual(context.window.lampa_settings.dcma, restrictions, 'the original restriction list is restored');
assert.equal(Lampa.Api.full({ id: 123, method: 'tv' }), true, 'ordinary Lampa lookups are unaffected');
assert.ok(head.children[0].indexOf('Cinema Inter') >= 0, 'Cinema defines its font family');
assert.ok(head.children[0].indexOf('body.lc-theme-active,.lc,.lc-editor-layer') >= 0, 'font styling is scoped to Cinema');
assert.ok(head.children[0].indexOf('.lc-nav__indicator{transition:transform .28s ease-out,opacity .15s ease}') >= 0, 'navigation moves without animating its width');
assert.ok(head.children[0].indexOf('.lc-nav__indicator:before{display:none!important}.lc-nav__indicator:after{animation:none!important}') >= 0, 'navigation has no stretching effect');
assert.ok(head.children[0].indexOf('.lc-card .lc-poster:before,.lc-card .lc-poster:after{display:none!important}') >= 0, 'poster glare is disabled');
assert.ok(head.children[0].indexOf('lc-filter-close .2s') >= 0, 'filter panel has a 200ms closing transition');
assert.ok(head.children[0].indexOf('body.lc-reduce-blur .lc-filter-tools .lc-filter') >= 0, 'filters have a no-blur fallback');
menu.children[0].trigger('hover:enter');
assert.equal(pushed[0].component, 'lampa_cinema_home');
var screen = new components.lampa_cinema_home();
active = screen.activity = { loader: function () {}, toggle: function () {} };
screen.create();
assert.equal(scrollOptions.mask, false, 'Cinema has no masked top and bottom bands');
assert.equal(scrollOptions.nopadding, true, 'Cinema removes built-in scroll padding');
screen.start();
assert.equal(requests.length, 6, 'six catalogue sources are requested');
assert.equal(requests[0], 'trending/all/day');
assert.ok(requests.indexOf('tv/popular') >= 0);
var html = screen.render().children[0];
assert.equal(html[0].listeners.mousemove, undefined, 'cards do not track pointer motion');
var content = html.find('.lc-content');
assert.equal(content.children.length, 7, 'catalogue and mood rows appear');
assert.ok(content.children[0].markup.indexOf('Топ-10 сегодня') >= 0, 'daily chart is first when there is no history or recommendations');
assert.ok(content.children[0].find('.lc-strip').children[0].markup.indexOf('lc-rank') >= 0, 'daily chart cards show their ranking');
assert.ok(content.children.some(function (row) { return row.markup && row.markup.indexOf('Выберите настроение') >= 0; }), 'mood section is present');
screen.start();
assert.equal(requests.length, 6, 'reactivating the current screen does not restart loading');
assert.equal(content.children.length, 7, 'reactivation keeps the rendered rows');
screen.pause();
screen.start();
assert.equal(requests.length, 12, 'returning after a pause refreshes the home screen');
var popularRow = content.children.filter(function (row) { return row.markup && row.markup.indexOf('Популярные фильмы') >= 0; })[0];
var firstCard = popularRow.find('.lc-strip').children[0];
firstCard.trigger('hover:focus');
assert.equal(lastScrollUpdate.center, true, 'focused cards are centered with breathing room');
var testNav = html.find('.lc-nav__item').items;
testNav[0].trigger('hover:focus');
var togglesBeforeEdge = toggles.length;
controls.left();
assert.equal(toggles.length, togglesBeforeEdge, 'left at the first Cinema tab does not open the native menu');
controls.right();
assert.strictEqual(lastNavigationFocus, testNav[1][0], 'right focuses the next tab without opening it');
assert.equal(replaced.length, 0, 'tab focus does not change page');
testNav[1].trigger('hover:enter');
assert.equal(pushed[pushed.length - 1].cinema_page, 'search', 'OK opens the focused tab');
pushed.pop();
testNav[6].trigger('hover:focus');
controls.left();
assert.strictEqual(lastNavigationFocus, testNav[5][0], 'left from the menu focuses the previous tab');
firstCard.trigger('hover:enter');
assert.equal(pushed[1].component, 'full');
assert.equal(pushed[1].id, 17);
assert.equal(pushed[1].source, 'tmdb');
var more = popularRow.find('.lc-strip').children[2];
more.trigger('hover:enter');
assert.equal(pushed[2].component, 'lampa_cinema_home');
assert.equal(pushed[2].cinema_path, 'movie/popular');
assert.equal(pushed[1].cinema_origin, true, 'full native card is tagged for Cinema styling');
html.find('.lc-hero-play').trigger('hover:focus');
html.find('.lc-hero-play').trigger('hover:enter');
assert.equal(pushed[pushed.length - 1].cinema_play, true, 'hero play opens the native source action');
intervalCallback();
assert.equal(html.find('.lc-title').value, 'Second film', 'featured carousel advances automatically');
controls.left();
html.find('.lc-hero-details').trigger('hover:focus');
controls.right();
assert.equal(html.find('.lc-title').value, 'Second film', 'right moves the featured carousel');
controls.left();
html.find('.lc-hero-play').trigger('hover:focus');
controls.left();
assert.equal(html.find('.lc-title').value, 'Test film', 'left returns to the previous featured title');
assert.equal(typeof controls.down, 'function');
assert.equal(typeof controls.back, 'function');
screen.destroy();
var navFocusedPage = new components.lampa_cinema_home({ cinema_page: 'search', cinema_nav_focus: true, cinema_transition: 'next' });
active = navFocusedPage.activity = { loader: function () {}, toggle: function () {} };
navFocusedPage.create(); navFocusedPage.start(); controls.toggle();
assert.strictEqual(lastCollectionFocus, navFocusedPage.render().children[0].find('.lc-nav__item').items[1], 'new tab starts with focus on its selected navigation item');
navFocusedPage.destroy();

var movieHistory = { id: 21, title: 'Unfinished film', original_title: 'Unfinished', poster_path: '/21.jpg', source: 'tmdb' };
var seriesHistory = { id: 22, name: 'Unfinished series', original_name: 'Unfinished Series', first_air_date: '2024-01-01', backdrop_path: '/series-wide.jpg', source: 'tmdb' };
Lampa.Favorite = {
    continues: function (type) { return type === 'movie' ? [movieHistory] : type === 'tv' ? [seriesHistory] : []; },
    get: function () { return [seriesHistory, movieHistory]; }
};
Lampa.Storage = { get: function (name, fallback) { return name === 'test_timeline' ? { a: { card: 'tv_22', season: 2, episode: 3, percent: 40, time: 600, duration: 3600, updated: 10 }, b: { card: 'tv_22', season: 3, episode: 4, percent: 50, time: 1200, duration: 3600, updated: 20 } } : fallback; } };
Lampa.Timeline = { watched: function () { return 42; }, filename: function () { return 'test_timeline'; }, link: function (card) { return { card: (card.original_name ? 'tv_' : 'movie_') + card.id }; } };
var originalGet = Lampa.Api.sources.tmdb.get;
Lampa.Api.sources.tmdb.get = function (url, params, success) { if (url === 'tv/22/season/3/episode/4') success({ still_path: '/episode.jpg' }); else originalGet(url, params, success); };
var personal = new components.lampa_cinema_home();
active = personal.activity = { loader: function () {}, toggle: function () {} };
personal.create();
var historyRow = personal.render().children[0].find('.lc-content').children[0];
var historyCards = historyRow.find('.lc-strip').children;
assert.ok(historyRow.markup.indexOf('Продолжить просмотр') >= 0);
assert.ok(historyCards[0].markup.indexOf('Unfinished series') >= 0, 'history order is preserved across media types');
assert.ok(historyCards[1].markup.indexOf('width:42%') >= 0, 'known film progress appears on the card');
assert.ok(historyCards[0].markup.indexOf('Сезон 3 · Серия 4') >= 0, 'latest known episode is displayed');
assert.ok(historyCards[0].markup.indexOf('Осталось 40 мин') >= 0, 'remaining time uses saved duration and position');
assert.ok(historyCards[0].markup.indexOf('width:50%') >= 0, 'series progress is displayed');
assert.equal(historyCards[0].find('.lc-continue-art').attr('src'), 'https://images.example//episode.jpg', 'episode artwork is used when available');
assert.ok(historyCards[0].markup.indexOf('lc-taste-badge') < 0 && historyCards[0].markup.indexOf('lc-kind') < 0 && historyCards[0].markup.indexOf('lc-rating') < 0, 'continue cards have no decorative badges');
personal.destroy();
Lampa.Api.sources.tmdb.get = originalGet;
delete Lampa.Favorite;
delete Lampa.Timeline;
delete Lampa.Storage;

var callbacks = [];
Lampa.Api.sources.tmdb.get = function (url, params, success, failure) { callbacks.push({ success: success, failure: failure }); };
var offline = new components.lampa_cinema_home();
active = offline.activity = { loader: function () {}, toggle: function () {} };
offline.create();
assert.equal(callbacks.length, 6, 'all catalogue requests start without serial timeouts');
callbacks.forEach(function (request) { request.failure(); });
var offlineContent = offline.render().children[0].find('.lc-content');
assert.ok(offlineContent.children.some(function (child) { return typeof child === 'string' && child.indexOf('Некоторые подборки') >= 0; }), 'network errors produce a visible retry state');
offline.destroy();

callbacks = [];
var closed = new components.lampa_cinema_home();
active = closed.activity = { loader: function () {}, toggle: function () { throw new Error('destroyed activity must not reactivate'); } };
closed.create();
closed.destroy();
callbacks.forEach(function (request) { request.success({ results: [{ id: 1, title: 'Late result' }] }); });
assert.equal(closed.render().children[0].find('.lc-content').children.length, 0, 'late network responses cannot update a destroyed screen');

var categories = new components.lampa_cinema_home({ cinema_page: 'categories' });
active = categories.activity = { loader: function () {}, toggle: function () {} };
categories.create();
var categoriesContent = categories.render().children[0].find('.lc-content');
var genreGrid = categoriesContent.children.filter(function (child) { return child.markup && child.markup.indexOf('lc-grid') >= 0; })[0];
var lgbt = genreGrid.children.filter(function (choice) { return choice.markup.indexOf('ЛГБТ') >= 0; })[0];
assert.ok(lgbt, 'LGBT collection is available alongside genres');
lgbt.trigger('hover:enter');
assert.equal(pushed[pushed.length - 1].cinema_theme, 'lgbt');
assert.equal(pushed[pushed.length - 1].cinema_mixed, true);
categories.destroy();

var browseRequests = [];
Lampa.Api.sources.tmdb.get = function (url, params, success) {
    browseRequests.push({ url: url, params: params });
    if (url === 'search/keyword') success({ results: [{ id: 501, name: 'lgbt' }, { id: 502, name: 'lgbt teen' }] });
    else success({ total_pages: 2, results: [{ id: 42, title: 'Found film', poster_path: '/film.jpg' }] });
};
var browse = new components.lampa_cinema_home({ cinema_page: 'browse', cinema_theme: 'lgbt', cinema_type: 'tv', title: 'ЛГБТ' });
active = browse.activity = { loader: function () {}, toggle: function () {} };
browse.create();
assert.equal(browseRequests[0].url, 'search/keyword');
assert.equal(browseRequests[1].url, 'discover/tv');
assert.equal(browseRequests[1].params.keywords, '501|502', 'thematic search uses TMDB keyword IDs');
var browseContent = browse.render().children[0].find('.lc-content');
var grid = browseContent.children.filter(function (child) { return child.markup && child.markup.indexOf('lc-grid') >= 0 && child.markup.indexOf('lc-grid-more') < 0; })[0];
assert.ok(grid.children[0].markup.indexOf('Found film') >= 0, 'catalogue renders returned items');
browse.start();
var moreBrowse = browseContent.children.filter(function (child) { return child.markup && child.markup.indexOf('lc-grid-more') >= 0; })[0];
moreBrowse.find('.lc-retry').trigger('hover:focus');
moreBrowse.find('.lc-retry').trigger('hover:enter');
controls.toggle();
var browseGrids = browseContent.children.filter(function (child) { return child.markup && child.markup.indexOf('lc-grid') >= 0 && child.markup.indexOf('lc-grid-more') < 0; });
assert.strictEqual(lastCollectionFocus, browseGrids[1].children[0], 'loading more retains focus at newly loaded results');
grid.children[0].trigger('hover:enter');
assert.equal(pushed[pushed.length - 1].component, 'full');
browse.destroy();
var filterDialog;
Lampa.Select = { show: function (options) { filterDialog = options; } };
var filtered = new components.lampa_cinema_home({ cinema_page: 'movie' });
active = filtered.activity = { loader: function () {}, toggle: function () {} };
filtered.create(); filtered.start();
function filterControls() { return filtered.render().children[0].find('.lc-content').children.filter(function (child) { return child.markup && child.markup.indexOf('lc-filter-tools') >= 0; })[0]; }
assert.equal(filterControls().children.length, 5, 'unfiltered catalogue has five controls');
filterControls().children[0].trigger('hover:focus');
filterControls().children[0].trigger('hover:enter');
assert.equal(filterDialog.title, 'Год');
assert.ok(filterDialog.items.every(function (item) { return item.value === '' || /^\d{4}$/.test(item.value); }), 'year menu contains only individual years');
filterDialog.onSelect({ value: '2020' });
assert.equal(browseRequests[browseRequests.length - 1].params.filter.primary_release_year, '2020');
assert.ok(filterControls().children[0].markup.indexOf('2020') >= 0, 'selected year is visible');
controls.toggle();
assert.strictEqual(lastCollectionFocus, filterControls().children[0], 'focus returns to the year control after applying');
assert.ok(filterControls().children.some(function (item) { return item.markup.indexOf('Сбросить') >= 0; }), 'active filters show reset');
assert.equal(filterControls().children.length, 6, 'active filter does not add individual reset buttons');
assert.ok(filterControls().children[5].markup.indexOf('lc-filter-reset') >= 0 && filterControls().children[5].markup.indexOf('lc-filter__arrow') < 0, 'reset uses its own style without a dropdown arrow');
var genreControl = filterControls().children.filter(function (item) { return item.markup.indexOf('Жанр') >= 0; })[0];
genreControl.trigger('hover:focus'); genreControl.trigger('hover:enter');
assert.equal(filterDialog.title, 'Жанр');
assert.ok(filterDialog.items.every(function (item) { return !item.checkbox; }), 'genres use single selection');
filterDialog.onSelect({ value: 'Драмы' });
assert.equal(browseRequests[browseRequests.length - 1].params.genres, '18', 'selected genre is applied');
genreControl = filterControls().children.filter(function (item) { return item.markup.indexOf('Драмы') >= 0; })[0];
genreControl.trigger('hover:focus'); genreControl.trigger('hover:enter');
assert.ok(filterDialog.items.some(function (item) { return item.value === 'Драмы' && item.selected; }), 'selected genre is marked');
filterDialog.onSelect({ value: 'Комедии' });
assert.equal(browseRequests[browseRequests.length - 1].params.genres, '35', 'new genre replaces previous selection');
var sortControl = filterControls().children.filter(function (item) { return item.markup.indexOf('Сортировка') >= 0; })[0];
sortControl.trigger('hover:focus'); sortControl.trigger('hover:enter');
filterDialog.onSelect({ value: 'vote_average.desc' });
assert.equal(browseRequests[browseRequests.length - 1].params.filter.sort_by, 'vote_average.desc');
sortControl = filterControls().children.filter(function (item) { return item.markup.indexOf('Сортировка') >= 0; })[0];
sortControl.trigger('hover:focus'); sortControl.trigger('hover:enter'); filterDialog.onSelect({ value: 'old' });
assert.equal(browseRequests[browseRequests.length - 1].params.filter.sort_by, 'primary_release_date.asc', 'oldest movie sort is supported');
filterControls().children.filter(function (item) { return item.markup.indexOf('>Сбросить<') >= 0; })[0].trigger('hover:enter');
assert.equal(filterControls().children.length, 5, 'reset removes all active controls');
assert.equal(browseRequests[browseRequests.length - 1].params.filter.primary_release_year, undefined);
filtered.destroy();
var tvFiltered = new components.lampa_cinema_home({ cinema_page: 'tv' });
active = tvFiltered.activity = { loader: function () {}, toggle: function () {} };
tvFiltered.create(); tvFiltered.start();
function tvFilterControls() { return tvFiltered.render().children[0].find('.lc-content').children.filter(function (child) { return child.markup && child.markup.indexOf('lc-filter-tools') >= 0; })[0]; }
tvFilterControls().children[0].trigger('hover:focus'); tvFilterControls().children[0].trigger('hover:enter');
filterDialog.onSelect({ value: '2021' });
assert.equal(browseRequests[browseRequests.length - 1].params.filter.first_air_date_year, '2021');
var tvGenre = tvFilterControls().children.filter(function (item) { return item.markup.indexOf('Жанр') >= 0; })[0];
tvGenre.trigger('hover:focus'); tvGenre.trigger('hover:enter'); filterDialog.onSelect({ value: 'Фантастика' });
assert.equal(browseRequests[browseRequests.length - 1].params.genres, '10765', 'TV genre uses the TV-specific identifier');
var activeGenreControl = tvFilterControls().children.filter(function (item) { return item.markup.indexOf('Фантастика') >= 0; })[0];
activeGenreControl.trigger('hover:focus'); activeGenreControl.trigger('hover:enter');
assert.ok(filterDialog.items.some(function (item) { return item.value === 'Фантастика' && item.selected; }), 'selected genre is marked');
filterDialog.onBack();
assert.strictEqual(lastNavigationFocus, activeGenreControl[0], 'closing a menu returns focus to its control');
activeGenreControl.trigger('hover:enter');
assert.ok(filterDialog.items.some(function (item) { return item.value === 'Фантастика' && item.selected; }), 'closing genre menu keeps selection');
filterDialog.onBack();
var tvSort = tvFilterControls().children.filter(function (item) { return item.markup.indexOf('Сортировка') >= 0; })[0];
tvSort.trigger('hover:focus'); tvSort.trigger('hover:enter'); filterDialog.onSelect({ value: 'name' });
assert.equal(browseRequests[browseRequests.length - 1].params.filter.sort_by, 'name.asc', 'TV name sort uses the supported TV field');
tvFiltered.destroy();
var stack = [];
Lampa.Activity.all = function () { return stack; };
Lampa.Storage = { get: function (name, fallback) { return fallback; } };
stack = [{ component: 'lampa_cinema_home' }, { component: 'full', cinema_origin: true }];
listeners.activity({ type: 'start', component: 'full', object: stack[1] });
assert.equal(body.classes['lc-theme-active'], true, 'Cinema theme follows the native film card');
assert.equal(body.classes['lc-detail-active'], true, 'native film card receives scoped visual styling');
assert.equal(body.classes['lc-detail-headless'], true, 'Cinema cards hide the redundant native header');
assert.equal(body.classes['lc-headless'], true, 'native header is hidden in Cinema detail views');
assert.equal(body.children.filter(function (child) { return child.markup && child.markup.indexOf('lc-detail-back') >= 0; }).length, 0, 'no floating back button is injected');
controllerListeners.toggle({ name: 'full_start' });
controllerListeners.toggle({ name: 'menu' });
assert.equal(toggles[toggles.length - 1], 'full_start', 'native side menu does not take focus in Cinema');
controllerListeners.toggle({ name: 'head' });
assert.equal(toggles[toggles.length - 1], 'full_start', 'a hidden header returns remote focus to the film controls');
stack.push({ component: 'external_source' });
listeners.activity({ type: 'start', component: 'external_source', object: stack[2] });
assert.equal(body.classes['lc-theme-active'], true, 'Cinema theme follows source screens in the Cinema activity stack');
stack.push({ component: 'torrents' });
listeners.activity({ type: 'start', component: 'torrents', object: stack[3] });
assert.equal(body.classes['lc-torrent-active'], true, 'torrent styling is enabled within Cinema');
assert.equal(body.classes['lc-headless'], true, 'torrent screen hides the native header');
Lampa.Storage.get = function (name, fallback) { return name === 'lc_hide_header' ? false : fallback; };
listeners.activity({ type: 'start', component: 'torrents', object: stack[3] });
assert.equal(body.classes['lc-headless'], false, 'native header can be restored in Cinema settings');
Lampa.Storage.get = function (name, fallback) { return fallback; };
listeners.activity({ type: 'start', component: 'full', object: stack[1] });
assert.equal(body.classes['lc-torrent-active'], false, 'torrent styling is removed on leaving the torrent page');
stack.push({ component: 'main', cinema_native: true });
listeners.activity({ type: 'start', component: 'main', object: stack[4] });
assert.equal(body.classes['lc-theme-active'], false, 'ordinary Lampa exits the Cinema theme');
assert.equal(body.classes['lc-headless'], false, 'ordinary Lampa keeps its native header');
var preferences = { lc_layout: { category_columns: 3, genres_hidden: ['Комедии'], genres_order: ['ЛГБТ', 'Боевики'], rows_order: ['discover/movie', 'movie/popular'], rows_hidden: ['movie/now_playing'], tabs_order: ['tv', 'home'], tabs_hidden: ['search'] } };
Lampa.Storage = { get: function (name, fallback) { return Object.prototype.hasOwnProperty.call(preferences, name) ? preferences[name] : fallback; }, set: function (name, value) { preferences[name] = value; } };
var coldCategories = new components.lampa_cinema_home({ cinema_page: 'categories' });
active = null;
coldCategories.activity = { loader: function () {}, toggle: function () { throw new Error('an inactive page must not take focus'); } };
coldCategories.create();
var coldHtml = coldCategories.render().children[0];
assert.ok(coldHtml.markup.indexOf('data-page="tv"') < coldHtml.markup.indexOf('data-page="home"'), 'saved tab order is applied');
assert.ok(coldHtml.markup.indexOf('data-page="search"') < 0, 'hidden tabs are not rendered');
assert.ok(coldHtml.markup.indexOf('lc-brand') < 0, 'the bar has no Cinema label');
var coldContent = coldHtml.find('.lc-content');
var coldGrid = coldContent.children.filter(function (child) { return child.markup && child.markup.indexOf('lc-category-grid') >= 0; })[0];
assert.ok(coldGrid.markup.indexOf('lc-cols-3') >= 0, 'category column count is applied');
assert.ok(coldGrid.children[0].markup.indexOf('ЛГБТ') >= 0, 'category order is applied');
assert.ok(!coldGrid.children.some(function (child) { return child.markup.indexOf('Комедии') >= 0; }), 'hidden genres are not rendered');
assert.ok(coldGrid.children.every(function (item) { return item.markup.indexOf('<svg') >= 0 && item.markup.indexOf('<img') < 0 && item.markup.indexOf('--lc-category-color:') >= 0; }), 'categories have monochrome SVG icons and individual colors without images');
coldCategories.destroy();
Lampa.Api.sources.tmdb.get = originalGet;
var customHome = new components.lampa_cinema_home();
active = customHome.activity = { loader: function () {}, toggle: function () {} };
customHome.create();
var customRows = customHome.render().children[0].find('.lc-content').children;
assert.ok(customRows[0].markup.indexOf('Шедевры кино') >= 0, 'saved home row order is applied');
assert.ok(!customRows.some(function (row) { return row.markup && row.markup.indexOf('Новинки кино') >= 0; }), 'hidden home rows are not rendered');
customHome.destroy();
preferences.lc_layout.rows_hidden = ['__continue', '__recommend', '__mood', 'trending/all/day', 'movie/now_playing', 'movie/popular', 'tv/popular', 'discover/movie', 'movie/upcoming'];
var emptyHome = new components.lampa_cinema_home();
active = emptyHome.activity = { loader: function () {}, toggle: function () {} };
emptyHome.create();
assert.ok(emptyHome.render().children[0].find('.lc-content').children[0].indexOf('Нет включённых подборок') >= 0, 'all-hidden rows produce guidance rather than a loading error');
emptyHome.destroy();
var mixedCalls = [];
Lampa.Api.sources.tmdb.get = function (url, params, success, failure) { mixedCalls.push({ url: url, params: params, success: success, failure: failure }); };
var mixed = new components.lampa_cinema_home({ cinema_page: 'browse', title: 'Комедии', cinema_mixed: true, cinema_genre_movie: 35, cinema_genre_tv: 35 });
active = mixed.activity = { loader: function () {}, toggle: function () {} };
mixed.create();
assert.deepEqual(mixedCalls.map(function (call) { return call.url; }), ['discover/movie', 'discover/tv'], 'genre requests films and series independently');
mixedCalls[0].success({ total_pages: 1, results: [{ id: 1, title: 'Film', vote_average: 7.65 }] });
mixedCalls[1].success({ total_pages: 1, results: [{ id: 2, name: 'Series', vote_average: 0 }] });
var mixedContent = mixed.render().children[0].find('.lc-content');
var mixedControls = mixedContent.children.filter(function (child) { return child.markup && child.markup.indexOf('lc-filter-tools') >= 0; })[0];
assert.ok(mixedControls.children.every(function (item) { return item.markup.indexOf('Жанр') < 0; }), 'genre-specific categories do not repeat the genre filter');
var mixedGrid = mixedContent.children.filter(function (child) { return child.markup && child.markup.indexOf('class="lc-grid"') >= 0; })[0];
assert.equal(mixedGrid.children.length, 2);
assert.ok(mixedGrid.children[0].markup.indexOf('Фильм') >= 0);
assert.ok(mixedGrid.children[1].markup.indexOf('Сериал') >= 0);
assert.ok(mixedGrid.children[0].markup.indexOf('lc-rating--good') >= 0 && mixedGrid.children[0].markup.indexOf('7.7') >= 0, 'known scores get a rounded rating badge');
assert.ok(mixedGrid.children[0].markup.indexOf('hsl(') < 0, 'rating uses the original gradient classes');
assert.ok(mixedGrid.children[1].markup.indexOf('lc-rating') < 0, 'missing scores do not get a fake rating');
mixedGrid.children[1].trigger('hover:enter');
assert.equal(pushed[pushed.length - 1].method, 'tv');
mixed.destroy();

var searchCalls = [];
Lampa.Api.sources.tmdb.get = function (url, params, success, failure) { searchCalls.push({ url: url, params: params, success: success, failure: failure }); };
var search = new components.lampa_cinema_home({ cinema_page: 'search' });
active = search.activity = { loader: function () {}, toggle: function () {} };
search.create();
var searchContent = search.render().children[0].find('.lc-content');
assert.ok(searchContent.children[0].indexOf('lc-search-privacy') < 0, 'search screen does not show the explanatory notice');
assert.equal(searchContent.find('.lc-search-keyboard').children[4].children.length, 7, 'last row contains only letters and punctuation');
assert.equal(searchContent.children[0].indexOf('lc-search-glow'), -1, 'keyboard has no moving background glow');
var searchInput = searchContent.find('.lc-search-input');
keyboardListener({ key: 'в', preventDefault: function () {} });
keyboardListener({ key: 'о', preventDefault: function () {} });
assert.equal(searchCalls.length, 2, 'each changed query schedules a search');
assert.equal(searchCalls[1].params.query, encodeURIComponent('во'));
searchCalls[1].success({ results: [{ id: 4, name: 'Новый результат', media_type: 'tv' }] });
searchCalls[0].success({ results: [{ id: 5, title: 'Устаревший результат', media_type: 'movie' }] });
var searchResults = searchContent.find('.lc-search-results');
assert.equal(searchResults.children.length, 1, 'stale responses cannot add results');
assert.ok(searchResults.children[0].children[0].markup.indexOf('Новый результат') >= 0);
search.start();
searchResults.children[0].children[0].trigger('hover:focus');
controls.left();
assert.strictEqual(lastNavigationFocus, searchContent.find('.lc-search-keyboard').children[0].children[0][0], 'returning from results focuses the top keyboard row');
controls.up();
assert.strictEqual(lastNavigationFocus, searchContent.find('.lc-search-keyboard').children[0].children[0][0], 'up from first results row also reaches the top keyboard row');
searchResults.children[0].children[0].trigger('hover:enter');
assert.equal(preferences.lc_search_history[0], 'во', 'opening a result saves the query locally');
var speechSession;
context.window.SpeechRecognition = function () { speechSession = this; this.start = function () {}; };
var voiceKey = searchContent.find('.lc-search-keyboard').children[3].children[7];
voiceKey.trigger('hover:enter');
speechSession.onresult({ results: [[{ transcript: 'Интерстеллар' }]] });
assert.equal(searchCalls[searchCalls.length - 1].params.query, encodeURIComponent('Интерстеллар'), 'recognized speech searches for the transcript');
speechSession.onend();
delete context.window.SpeechRecognition;
searchInput.removeAttr = function () { this.removedReadonly = true; return this; };
searchInput[0].focus = function () { this.wasFocused = true; };
voiceKey.trigger('hover:enter');
assert.ok(searchInput.removedReadonly && searchInput[0].wasFocused, 'unsupported speech recognition opens system text input');
searchInput.val('Дюна'); searchInput.trigger('input');
assert.equal(searchCalls[searchCalls.length - 1].params.query, encodeURIComponent('Дюна'), 'system keyboard input updates search');
searchInput.trigger('blur');
assert.equal(searchInput.attr('readonly'), 'readonly', 'search input returns to display-only after system input');
search.destroy();
preferences.lc_layout = { rows_order: ['__continue', 'movie/popular'], rows_hidden: [], category_columns: 4 };
var lastSelect;
Lampa.Select = { show: function (options) { lastSelect = options; } };
var editorScreen = new components.lampa_cinema_home({ cinema_page: 'categories' });
active = editorScreen.activity = { loader: function () {}, toggle: function () {} };
editorScreen.create(); editorScreen.start();
var settingsNav = editorScreen.render().children[0].find('.lc-nav__item').items[6];
settingsNav.trigger('hover:enter');
assert.ok(lastSelect.items.some(function (item) { return item.action === 'motion'; }), 'glass motion can be disabled');
lastSelect.onSelect({ action: 'motion' });
assert.equal(preferences.lc_glass_motion, false, 'motion preference is saved');
assert.equal(body.classes['lc-motion-off'], true, 'motion preference is applied');
lastSelect.onSelect({ action: 'motion' });
assert.equal(preferences.lc_glass_motion, true, 'glass motion can be restored');
assert.ok(lastSelect.items.some(function (item) { return item.action === 'about' && item.title.indexOf(Lampa.Manifest.plugins.version) !== -1; }), 'settings display the plugin version');
lastSelect.onSelect({ action: 'about' });
assert.equal(lastSelect.title, 'О плагине Cinema');
assert.equal(lastSelect.items[0].title, 'Версия ' + Lampa.Manifest.plugins.version);
lastSelect.onBack();
assert.equal(lastSelect.title, 'Меню Cinema', 'back returns from version information');
settingsNav.trigger('hover:enter');
assert.ok(lastSelect.items.some(function (item) { return item.action === 'recommendations'; }), 'recommendations are available in the Cinema menu');
lastSelect.onSelect({ action: 'recommendations' });
assert.equal(pushed[pushed.length - 1].cinema_page, 'recommendations', 'menu opens recommendations');
settingsNav.trigger('hover:enter');
lastSelect.onSelect({ action: 'layout' });
lastSelect.onSelect({ action: 'rows' });
var editor = body.children.filter(function (child) { return child.markup && child.markup.indexOf('lc-editor-layer') >= 0; }).pop();
var editorRows = editor.find('.lc-editor-scroll').children[0];
assert.ok(editorRows.children[1].markup.indexOf('Популярные фильмы') >= 0);
editorRows.children[1].children[0].trigger('hover:enter');
assert.equal(preferences.lc_layout.rows_order[0], 'movie/popular', 'one activation moves a row and saves it');
assert.equal(preferences.lc_layout.category_columns, 4, 'editing preserves unrelated settings');
assert.ok(editorRows.children[0].markup.indexOf('Популярные фильмы') >= 0, 'editor immediately shows the new order');
editorRows.children[0].children[2].trigger('hover:enter');
assert.ok(preferences.lc_layout.rows_hidden.indexOf('movie/popular') >= 0, 'one activation toggles visibility');
editorRows.children[0].children[2].trigger('hover:enter');
assert.ok(preferences.lc_layout.rows_hidden.indexOf('movie/popular') < 0, 'visibility can be restored');
controls.back();
assert.equal(lastSelect.title, 'Настроить Cinema', 'back returns to the layout menu');
editorScreen.destroy();

var recCalls = [], favoriteReads = [];
preferences.lc_recommend_personal = true;
preferences.lc_recommend_feedback = { likes: [], hidden: ['movie:90'] };
Lampa.Favorite = { get: function (options) {
    favoriteReads.push(options.type);
    if (options.type === 'like') return [{ id: 11, title: 'Любимый фильм', source: 'tmdb' }];
    if (options.type === 'book') return [{ id: 20, title: 'Чужой каталог', source: 'foreign' }];
    if (options.type === 'history') return [{ id: 22, name: 'Просмотренный сериал', first_air_date: '2024', source: 'tmdb' }];
    return [];
} };
Lampa.Api.sources.tmdb.get = function (url, params, success, failure) { recCalls.push({ url: url, success: success, failure: failure }); };
var recScreen = new components.lampa_cinema_home();
active = recScreen.activity = { loader: function () {}, toggle: function () {} };
recScreen.create();
var recommendationCalls = recCalls.filter(function (call) { return /\/recommendations$/.test(call.url); });
assert.deepEqual(recommendationCalls.map(function (call) { return call.url; }), ['movie/11/recommendations', 'tv/22/recommendations'], 'home recommendations use both liked and watched titles');
recommendationCalls[0].success({ results: [{ id: 70, title: 'Найденный фильм', poster_path: '/70.jpg', backdrop_path: '/70-wide.jpg' }, { id: 11, title: 'Любимый фильм', poster_path: '/11.jpg', backdrop_path: '/11-wide.jpg' }, { id: 90, title: 'Скрытый фильм', poster_path: '/90.jpg', backdrop_path: '/90-wide.jpg' }] });
recommendationCalls[1].success({ results: [{ id: 80, name: 'Найденный сериал', poster_path: '/80.jpg', backdrop_path: '/80-wide.jpg' }] });
var recHtml = recScreen.render().children[0];
assert.equal(recHtml.find('.lc-title').value, 'Найденный фильм', 'personalized recommendations become the hero banner');
assert.ok(recHtml.find('.lc-eyebrow').value.indexOf('Любимый фильм') >= 0, 'banner explains why it was chosen');
recScreen.start();
recHtml.find('.lc-hero-details').trigger('hover:focus');
controls.right();
assert.equal(recHtml.find('.lc-title').value, 'Найденный сериал', 'carousel includes recommendations from viewing history');
recCalls.filter(function (call) { return !/\/recommendations$|\/images$/.test(call.url); }).forEach(function (call) { call.success({ results: [{ id: 99, title: 'Популярное', poster_path: '/99.jpg', backdrop_path: '/99-wide.jpg' }] }); });
assert.notEqual(recHtml.find('.lc-title').value, 'Популярное', 'late popular results do not replace personalized banners');
recScreen.destroy();

recCalls = []; favoriteReads = [];
var genericRec = new components.lampa_cinema_home({ cinema_page: 'recommendations' });
active = genericRec.activity = { loader: function () {}, toggle: function () {} };
genericRec.create();
assert.deepEqual(recCalls.map(function (call) { return call.url; }), ['movie/popular', 'tv/popular']);
recCalls[0].success({ results: [{ id: 51, title: 'Популярный фильм', poster_path: '/51.jpg' }] });
recCalls[1].success({ results: [{ id: 52, name: 'Популярный сериал', poster_path: '/52.jpg' }] });
var genericArea = genericRec.render().children[0].find('.lc-content').children.filter(function (child) { return child.markup && child.markup.indexOf('lc-rec-results') >= 0; })[0];
genericArea.children[0].children[1].trigger('hover:enter');
assert.equal(preferences.lc_recommend_feedback.likes[0].id, 51, 'OK adds a title to taste preferences');
genericRec.destroy();
var fullBody = new Fake(), fullButtons = fullBody.find('.full-start-new__buttons');
fullButtons.find('.lc-taste-button').length = 0;
fullBody.find('.full-start-new__poster').find('.lc-taste-badge').length = 0;
var fullStart = {};
stack = [{ component: 'lampa_cinema_home' }];
var sourceOpened = 0, playRequest = { cinema_origin: true, source: 'tmdb', method: 'movie', cinema_play: true };
fullBody.find('.full-start-new__buttons .button--play').on('hover:enter', function () { sourceOpened++; });
listeners.full({ type: 'complite', object: playRequest, body: fullBody, link: { items: [fullStart] }, data: { movie: { id: 51, title: 'Популярный фильм' } } });
assert.equal(sourceOpened, 1, 'hero play invokes the native source chooser');
assert.equal(playRequest.cinema_play, false, 'native play is invoked only once');
fullButtons.find('.lc-taste-button').length = 0;
listeners.full({ type: 'complite', object: { cinema_origin: true, source: 'tmdb', method: 'movie' }, body: fullBody, link: { items: [fullStart] }, data: { movie: { id: 51, title: 'Популярный фильм', poster_path: '/51.jpg' } } });
var tasteButton = fullButtons.find('.button--play').afterItem;
assert.equal(fullBody.find('.full-start-new__poster').children.length, 0, 'detail poster has no heart badge');
assert.equal(tasteButton.find('span').value, 'В моих вкусах', 'card reflects taste settings');
assert.equal(tasteButton.attr('aria-pressed'), 'true');
tasteButton.trigger('hover:enter');
assert.equal(tasteButton.find('span').value, 'Добавить во вкусы', 'card can remove a preference');
assert.equal(tasteButton.attr('aria-pressed'), 'false', 'heart updates immediately after removal');
assert.equal(preferences.lc_recommend_feedback.likes.length, 0);
tasteButton.trigger('hover:enter');
assert.equal(preferences.lc_recommend_feedback.likes[0].id, 51, 'card can restore a preference');
assert.equal(tasteButton.attr('aria-pressed'), 'true', 'heart updates immediately after adding');
tasteButton.trigger('hover:focus');
assert.equal(fullStart.last, tasteButton[0], 'native card retains focus for remote navigation');
var nativeBody = new Fake();
nativeBody.find('.full-start-new__buttons').find('.lc-taste-button').length = 0;
stack = [{ component: 'main', cinema_native: true }];
listeners.full({ type: 'complite', object: { source: 'tmdb', method: 'movie' }, body: nativeBody, data: { movie: { id: 51, title: 'Популярный фильм' } } });
assert.equal(nativeBody.find('.full-start-new__buttons').children.length, 0, 'ordinary Lampa cards are not modified');
recCalls = []; favoriteReads = [];
preferences.lc_recommend_personal = false;
var disabledHome = new components.lampa_cinema_home();
active = disabledHome.activity = { loader: function () {}, toggle: function () {} };
disabledHome.create();
assert.equal(favoriteReads.length, 0, 'personalization off does not read history or lists for recommendations');
assert.equal(recCalls.filter(function (call) { return call.url.indexOf('/recommendations') >= 0; }).length, 0);
disabledHome.destroy();
var nativeLiked = [{ id: 62, title: 'Отмечено в Lampa', source: 'tmdb' }];
preferences.lc_likes_migrated = false;
preferences.lc_recommend_feedback = { likes: [{ id: 61, title: 'Отмечено в Cinema', source: 'tmdb' }], hidden: [] };
Lampa.Favorite = {
    check: function (card) { return { like: nativeLiked.some(function (item) { return item.id === card.id; }) }; },
    add: function (type, card) { nativeLiked.push(card); },
    remove: function (type, card) { nativeLiked = nativeLiked.filter(function (item) { return item.id !== card.id; }); },
    get: function (options) { return options.type === 'like' ? nativeLiked.slice() : []; },
    continues: function () { return []; }
};
var combined = new components.lampa_cinema_home({ cinema_page: 'favorite' });
active = combined.activity = { loader: function () {}, toggle: function () {} };
combined.create();
assert.equal(preferences.lc_likes_migrated, true, 'old Cinema likes migrate only after Lampa confirms them');
assert.equal(nativeLiked.length, 2, 'migration preserves native likes and adds old Cinema likes');
var combinedRows = combined.render().children[0].find('.lc-content').children;
var likesRow = combinedRows.filter(function (row) { return row.markup && row.markup.indexOf('Нравится') >= 0; })[0];
assert.equal(likesRow.find('.lc-strip').children.length, 3, 'both likes appear in the shared list');
var likedPoster = likesRow.find('.lc-strip').children[0];
assert.ok(likedPoster.markup.indexOf('<span class="lc-kind"><svg') >= 0, 'content type badge has an icon');
assert.ok(likedPoster.markup.indexOf('is-selected') >= 0, 'liked poster displays its state');
assert.equal(likedPoster.markup.indexOf('role="button"'), -1, 'poster heart is an indicator, not a button');
assert.equal(likedPoster.events['hover:long'], undefined, 'long press does not toggle the poster heart');
var markedBody = new Fake();
markedBody.find('.full-start-new__buttons').find('.lc-taste-button').length = 0;
stack = [{ component: 'lampa_cinema_home' }];
listeners.full({ type: 'complite', object: { cinema_origin: true, source: 'tmdb', method: 'movie' }, body: markedBody, data: { movie: { id: 62, title: 'Отмечено в Lampa' } } });
var sharedHeart = markedBody.find('.full-start-new__buttons').find('.button--play').afterItem;
assert.equal(sharedHeart.attr('aria-pressed'), 'true', 'native like is reflected by the Cinema heart');
sharedHeart.trigger('hover:enter');
assert.equal(nativeLiked.length, 1, 'removing a Cinema heart removes the native like');
sharedHeart.trigger('hover:enter');
assert.equal(nativeLiked.length, 2, 'adding a Cinema heart adds the native like');
combined.destroy();
var cloudItems = [], cloudPending = [];
preferences.lc_likes_migrated = false;
preferences.lc_recommend_feedback = { likes: [{ id: 71, title: 'Ожидание синхронизации', source: 'tmdb' }], hidden: [] };
Lampa.Favorite = {
    check: function (card) { return { like: cloudItems.some(function (item) { return item.id === card.id; }) }; },
    add: function (type, card) { cloudPending.push(card); },
    remove: function () {},
    get: function (options) { return options.type === 'like' ? cloudItems.slice() : []; },
    continues: function () { return []; }
};
var waiting = new components.lampa_cinema_home({ cinema_page: 'favorite' });
active = waiting.activity = { loader: function () {}, toggle: function () {} };
waiting.create();
assert.equal(preferences.lc_likes_migrated, false, 'pending cloud migration is not marked complete');
assert.equal(cloudPending.length, 1, 'pending cloud migration does not issue duplicate additions');
assert.equal(preferences.lc_recommend_feedback.likes[0].id, 71, 'legacy preference remains preserved while awaiting sync');
cloudItems = cloudPending.slice();
waiting.pause(); waiting.start(); waiting.pause(); waiting.start();
assert.equal(preferences.lc_likes_migrated, true, 'migration completes after the cloud confirms the like');
waiting.destroy();
delete Lampa.Favorite;
console.log('Smoke test passed: featured carousel, catalogue, native cards, LGBT categories, search parameters, failures and lifecycle.');
