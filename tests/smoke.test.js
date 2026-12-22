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
Fake.prototype.addClass = function (names) { var self = this; self.classes = self.classes || {}; String(names || '').split(/\s+/).forEach(function (name) { if (name) self.classes[name] = true; }); return self; };
Fake.prototype.hasClass = function (name) { return !!(this.classes && this.classes[name]); };
Fake.prototype.removeClass = function (names) { var self = this; self.classes = self.classes || {}; String(names || '').split(/\s+/).forEach(function (name) { if (name) self.classes[name] = false; }); return self; };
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
    Parser: {get:function () {}, clear:function () {}},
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
var playerEventHandlers = {}, videoEventHandlers = {};
Lampa.Player = { listener: { follow: function (name, fn) { playerEventHandlers[name] = playerEventHandlers[name] || []; playerEventHandlers[name].push(fn); } } };
Lampa.PlayerVideo = { listener: { follow: function (name, fn) { videoEventHandlers[name] = videoEventHandlers[name] || []; videoEventHandlers[name].push(fn); } } };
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
assert.equal(playerEventHandlers.start.length, 1, 'credit tracking is installed once');
assert.equal(videoEventHandlers.timeupdate.length, 1, 'credit tracking listens for player progress once');
assert.equal(Lampa.Manifest.plugins.version, require('../package.json').version);
context.window.lampa_settings.lgbt = { '123_tv': true };
assert.equal(context.window.lampa_settings.lgbt, undefined, 'LGBT list cannot re-enable the Lampa card filter');
var restrictions = context.window.lampa_settings.dcma;
assert.equal(Lampa.Api.full({ id: 123, method: 'tv', cinema_origin: true }), false, 'Cinema card lookup passes the local list check');
assert.strictEqual(context.window.lampa_settings.dcma, restrictions, 'the original restriction list is restored');
assert.equal(Lampa.Api.full({ id: 123, method: 'tv' }), true, 'ordinary Lampa lookups are unaffected');
assert.ok(head.children[0].indexOf('Cinema Inter') >= 0, 'Cinema defines its font family');
assert.ok(head.children[0].indexOf('body.lc-theme-active,.lc,.lc-editor-layer') >= 0, 'font styling is scoped to Cinema');
assert.ok(head.children[0].indexOf('body.lc-detail-active:before{content:') >= 0, 'detail background has its own layer independent of native body styles');
assert.ok(head.children[0].indexOf('.lc-nav__indicator{transition:transform .28s ease-out,opacity .15s ease}') >= 0, 'navigation moves without animating its width');
assert.ok(head.children[0].indexOf('.lc-nav__indicator:before{display:none!important}.lc-nav__indicator:after{animation:none!important}') >= 0, 'navigation has no stretching effect');
assert.ok(head.children[0].indexOf('.lc-card .lc-poster:before,.lc-card .lc-poster:after{display:none!important}') >= 0, 'poster glare is disabled');
assert.ok(head.children[0].indexOf('lc-filter-close .2s') >= 0, 'filter panel has a 200ms closing transition');
assert.ok(head.children[0].indexOf('body.lc-reduce-blur .lc-filter-tools .lc-filter') >= 0, 'filters have a no-blur fallback');
var focusStyleStart = head.children[0].lastIndexOf('.lc-card.focus .lc-poster,.lc-card.focus .lc-more{');
var focusStyle = head.children[0].slice(focusStyleStart, head.children[0].indexOf('}', focusStyleStart));
assert.ok(focusStyleStart >= 0 && focusStyle.indexOf('0 0 .85em rgba(160,207,255,.72)') >= 0, 'focused posters use a glow');
assert.equal(focusStyle.indexOf('0 0 0 '), -1, 'focused posters have no solid outline');
assert.ok(head.children[0].indexOf('body.lc-reduce-blur .lc *') >= 0, 'low-power mode consistently disables blur on Cinema elements');
assert.ok(head.children[0].indexOf('body.lc-detail-active.lc-detail-tv .full-descr{display:flex') >= 0, 'TV detail columns have a flex layout without requiring CSS grid');
assert.ok(head.children[0].indexOf('body.lc-detail-active.lc-detail-tv .lc-detail-cast{flex:1 1 0%') >= 0, 'TV cast preview remains beside the description');
assert.ok(head.children[0].indexOf('.lc-detail-description>.items-line__head{padding-left:3.5vw;padding-right:3.5vw}') >= 0, 'description heading aligns with the detail content');
menu.children[0].trigger('hover:enter');
assert.equal(pushed[0].component, 'lampa_cinema_home');
var screen = new components.lampa_cinema_home();
active = screen.activity = { loader: function () {}, toggle: function () {} };
screen.create();
assert.equal(scrollOptions.mask, false, 'Cinema has no masked top and bottom bands');
assert.equal(scrollOptions.nopadding, true, 'Cinema removes built-in scroll padding');
screen.start();
assert.equal(requests.length, 9, 'nine catalogue sources are requested');
assert.equal(requests[0], 'trending/all/day');
assert.ok(requests.indexOf('tv/popular') >= 0);
var html = screen.render().children[0];
assert.equal(html[0].listeners.mousemove, undefined, 'cards do not track pointer motion');
var content = html.find('.lc-content');
assert.equal(content.children.length, 10, 'catalogue and mood rows appear');
assert.ok(content.children[0].markup.indexOf('Топ-10 сегодня') >= 0, 'daily chart is first when there is no history or recommendations');
assert.ok(content.children[0].find('.lc-strip').children[0].markup.indexOf('lc-rank') >= 0, 'daily chart cards show their ranking');
assert.ok(content.children.some(function (row) { return row.markup && row.markup.indexOf('Выберите настроение') >= 0; }), 'mood section is present');
['Фильмы на вечер', 'До 90 минут', 'Скрытые жемчужины'].forEach(function (name) {
    assert.ok(content.children.some(function (row) { return row.markup.indexOf(name) >= 0; }), name);
});
screen.start();
assert.equal(requests.length, 9, 'reactivating the current screen does not restart loading');
assert.equal(content.children.length, 10, 'reactivation keeps the rendered rows');
screen.pause();
screen.start();
assert.equal(requests.length, 9, 'returning to unchanged home reuses the loaded rows');
var savedLater = [], plus = html.find('.lc-hero-save');
Lampa.Favorite = {
    check: function (card) { return {book:true, wath:savedLater.indexOf(card) >= 0}; },
    add: function (type, card) { if (type === 'wath') savedLater.push(card); },
    remove: function (type, card) { if (type === 'wath') savedLater = savedLater.filter(function (c) { return c !== card; }); }
};
plus.trigger('hover:enter');
assert.equal(savedLater.length, 1, 'banner saves to watch later even if already bookmarked');
assert.equal(plus.value, '✓');
plus.trigger('hover:enter');
assert.equal(savedLater.length, 0);
assert.equal(plus.value, '＋');
var savedTimer = context.setTimeout, pendingChecks = [], notices = [], oldNoty = Lampa.Noty, writes = 0, queuedCard;
context.setTimeout = function (fn) { pendingChecks.push(fn); };
Lampa.Noty = { show: function (message) { notices.push(message); } };
Lampa.Favorite.add = function (type, card) { writes++; queuedCard = card; };
plus.trigger('hover:enter');
plus.trigger('hover:enter');
assert.equal(writes, 1);
assert.equal(notices.length, 0, 'no premature error during sync');
savedLater.push(queuedCard);
pendingChecks.shift()();
assert.equal(plus.value, '✓');
assert.equal(notices[0], 'Добавлено в «Буду смотреть»');
Lampa.Favorite.remove = function () {};
plus.trigger('hover:enter');
while (pendingChecks.length) pendingChecks.shift()();
assert.equal(plus.value, '✓');
assert.ok(notices[1].includes('не подтвердила'));
context.setTimeout = savedTimer;
Lampa.Noty = oldNoty;
delete Lampa.Favorite;
var popularRow = content.children.filter(function (row) { return row.markup && row.markup.indexOf('Популярные фильмы') >= 0; })[0];
var firstCard = popularRow.find('.lc-strip').children[0];
firstCard.trigger('hover:focus');
assert.equal(firstCard.classes.focus, true, 'Cinema marks focused cards even if the host does not add the class');
assert.equal(lastScrollUpdate.center, true, 'focused cards are centered with breathing room');
context.window.innerWidth = 1920;
context.window.innerHeight = 1080;
var sectionNode = { parentNode: content[0], offsetTop: 612 };
firstCard[0].parentNode = { parentNode: sectionNode };
firstCard.trigger('hover:focus');
assert.ok(html.hasClass('lc-browsing'), 'home compacts on card focus');
assert.equal(content[0].scrollTop, 612, 'only the list scrolls to the focused section');
assert.equal(lastScrollUpdate.center, false, 'outer screen stays at the top');
html.find('.lc-hero-play').trigger('hover:focus');
assert.ok(!html.hasClass('lc-browsing'), 'returning to hero restores full height');
assert.equal(content[0].scrollTop, 0);
delete firstCard[0].parentNode;
delete context.window.innerWidth;
delete context.window.innerHeight;
firstCard.trigger('hover:focus');
var testNav = html.find('.lc-nav__item').items;
testNav[0].trigger('hover:focus');
assert.equal(firstCard.classes.focus, false, 'moving focus clears the previous Cinema card');
assert.equal(testNav[0].classes.focus, true, 'Cinema marks the newly focused navigation item');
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
assert.equal(pushed.pop().component,'torrents');
controls.right();
assert.strictEqual(lastNavigationFocus, html.find('.lc-hero-details')[0]);

html.find('.lc-hero-details').trigger('hover:focus');
html.find('.lc-hero-details').trigger('hover:enter');
assert.equal(pushed[pushed.length - 1].component, 'full', 'details opens the film card');
var originalTimeout = context.setTimeout, heroTimers = [];
context.setTimeout = function (fn, delay) { if (delay === 650) { heroTimers.push(fn); return heroTimers.length; } return originalTimeout(fn, delay); };
intervalCallback();
assert.equal(html.find('.lc-title').value, 'Test film', 'do not change film when details is focused');
html.find('.lc-hero-play').trigger('hover:focus');
intervalCallback();
assert.equal(html.find('.lc-title').value, 'Second film', 'featured carousel advances automatically');
assert.equal(html.find('.lc-hero__content').classes['lc-enter-right'], true, 'automatic banner transition arrives from the right');
assert.equal(html.find('.lc-hero__image').classes['lc-exit-left'], true, 'the previous background exits left');
assert.equal(html.find('.lc-hero__next').classes['lc-from-right'], true, 'the next background enters from the right');
heroTimers.shift()();
controls.left();
assert.equal(html.find('.lc-hero__content').classes['lc-enter-left'], true, 'left arrow slides the banner from the left');
assert.equal(html.find('.lc-hero__image').classes['lc-exit-right'], true, 'the previous background exits right');
assert.equal(html.find('.lc-hero__next').classes['lc-from-left'], true, 'the previous background enters from the left');
heroTimers.shift()();
html.find('.lc-hero-save').trigger('hover:focus'); controls.right(); html.find('.lc-hero-play').trigger('hover:focus');
assert.equal(html.find('.lc-hero__content').classes['lc-enter-right'], true, 'right arrow slides the banner from the right');
heroTimers.shift()();
assert.equal(html.find('.lc-title').value, 'Second film', 'right moves the featured carousel');
controls.left();
assert.equal(html.find('.lc-title').value, 'Test film', 'left returns to the previous featured title');
heroTimers.shift()();
var heroLoads = [], warmLoads = [];
var originalHeroTimer = context.setTimeout;
context.setTimeout = function (fn, delay) {
    if (delay === 1400) { warmLoads.push(fn); return 42; }
    return originalHeroTimer(fn, delay);
};
context.window.Image = function () { heroLoads.push(this); };
html.find('.lc-hero-save').trigger('hover:focus'); controls.right(); html.find('.lc-hero-play').trigger('hover:focus');
assert.equal(html.find('.lc-title').value, 'Test film', 'keep the visible title until its replacement has loaded');
controls.left();
heroLoads.shift().onload();
assert.equal(heroTimers.length, 0, 'returning to the current banner invalidates the late image');
html.find('.lc-hero-save').trigger('hover:focus'); controls.right(); html.find('.lc-hero-play').trigger('hover:focus');
heroLoads.shift().onload();
assert.equal(html.find('.lc-title').value, 'Second film');
controls.left();
heroLoads.shift().onload();
assert.equal(heroTimers.length, 1, 'a reversal waits for the current slide');
assert.ok(html.find('.lc-hero__next').hasClass('lc-from-right'));
heroTimers.shift()();
assert.ok(/backdrop2.jpg/.test(html.find('.lc-hero__image').styles['background-image']), 'reversal starts on the incoming frame');
assert.ok(html.find('.lc-hero__next').hasClass('lc-from-left'));
heroTimers.shift()();
assert.ok(/backdrop.jpg/.test(html.find('.lc-hero__image').styles['background-image']));
assert.equal(html.find('.lc-hero__next').hasClass('is-visible'), false);
assert.equal(html.find('.lc-title').value, 'Test film');
assert.ok(warmLoads.length);
warmLoads.pop()();
var warmed = heroLoads.pop();
assert.ok(/backdrop2.jpg/.test(warmed.src), 'only the next banner is prefetched');
warmed.complete = true; warmed.naturalWidth = 1280;
intervalCallback();
assert.equal(heroLoads.length,0,'reuse a completed preload instead of creating another image');
assert.equal(html.find('.lc-title').value,'Second film');
heroTimers.shift()();
delete context.window.Image;
context.setTimeout = originalTimeout;
assert.equal(typeof controls.down, 'function');
assert.equal(typeof controls.back, 'function');
screen.destroy();
(function testCatalogueAndGuide() {
    var stored = {}, profile = 'one', clock = 1234567, oldSelect = Lampa.Select, dialog, reqs = [];
    context.window.localStorage = {
        setItem:function (key,value) { stored[key] = value; }, getItem:function (key) { return stored[key]; },
        removeItem:function (key) { delete stored[key]; }
    };
    context.Date = {now:function () {return clock;}};
    Lampa.Storage = { get:function (key,value) {return value;}, field:function () {return '';} };
    Lampa.Timeline = {filename:function () {return profile;}};
    function launch(opts) {
        var c = new components.lampa_cinema_home(opts);
        active = c.activity = {loader:function () {}, toggle:function () {}};
        c.create(); c.start();
        return c;
    }
    function visit(count) {
        var previous = requests.length, home = launch();
        assert.equal(requests.length - previous, count, 'public catalogue calls');
        var rows = home.render().children[0].find('.lc-content').children;
        assert.equal(rows.length,10);
        var mood = rows.filter(function (row) {return row.markup.indexOf('lc-mood') >= 0;})[0];
        var surprise = mood.find('.lc-strip').children[6];
        surprise.trigger('hover:enter');
        var first = pushed.pop();
        assert.equal(first.cinema_page,'guide');
        surprise.trigger('hover:enter');
        assert.notEqual(pushed.pop().cinema_card.id,first.cinema_card.id);
        home.destroy();
    }
    visit(9); visit(0);
    assert.equal(Object.keys(stored).length,9);
    stored[Object.keys(stored)[0]] = 'broken';
    visit(1);
    clock += 300001; visit(9);
    profile = 'two'; visit(9);
    context.window.localStorage.setItem = function () {throw new Error('full');};
    clock += 300001; visit(9);
    delete context.window.localStorage; delete context.Date;
    var oldApi = Lampa.Api.sources.tmdb.get;
    Lampa.Api.sources.tmdb.get = function (path, params, ok, fail) {reqs.push({path:path,params:params,ok:ok,fail:fail});};
    Lampa.Select = {show:function (d) {dialog = d;}};
    var guide = launch({cinema_page:'guide',cinema_type:'tv',cinema_card:{id:123,name:'Guide'}});
    var page = guide.render().children[0].find('.lc-content');
    assert.equal(reqs[0].path,'tv/123');
    reqs[0].ok({id:123,name:'Guide',original_name:'SKAM France',overview:'<TV>',seasons:[{season_number:1},{season_number:2}]});
    assert.ok(page.children[0].markup.indexOf('&lt;TV&gt;') >= 0);
    assert.equal(reqs[1].path,'tv/123/season/1');
    page.children[1].children[0].trigger('hover:enter');
    dialog.onSelect({value:2});
    assert.equal(reqs[2].path,'tv/123/season/2');
    reqs[2].ok({season_number:2,episodes:[{episode_number:1,name:'Correct season'}]});
    reqs[1].ok({season_number:1,episodes:[{episode_number:1,name:'Stale season'}]});
    assert.ok(page.children[2].children[0].markup.indexOf('Correct season') >= 0);
    page.children[2].children[0].trigger('hover:enter');
    var fieldBefore = Lampa.Storage.field;
    Lampa.Storage.field = function (key) {return key==='parser_use' ? true : key==='parse_lang' ? 'lg' : '';};
    ['all','season','episode'].forEach(function (action,i) {
        page.children[2].children[0].trigger('hover:enter');
        dialog.onSelect(dialog.items.filter(function (item) {return item.action===action;})[0]);
        var request=pushed.pop();
        assert.equal(request.component,'torrents');
        assert.equal(request.search,['Guide','SKAM France S02','SKAM France S02E01'][i]);
        assert.equal(request.cinema_target.season,2);
        assert.equal(request.cinema_target.episode,1);
        assert.equal(request.movie.title,'Guide');
    });
    Lampa.Storage.field = fieldBefore;
    page.children[2].children[0].trigger('hover:enter');
    dialog.onSelect({action:'full'});
    assert.equal(pushed.pop().component,'full');
    guide.destroy();
    var film = launch({cinema_page:'guide',cinema_type:'movie',cinema_card:{id:25,title:'Film',overview:'<Known synopsis>'}});
    reqs.pop().fail();
    var basic = film.render().children[0].find('.lc-content').children[0].markup;
    assert.ok(basic.indexOf('Film')>=0 && basic.indexOf('&lt;Known synopsis&gt;')>=0 && basic.indexOf('Подробности недоступны')>=0);
    film.render().children[0].find('.lc-content').children[1].children[0].trigger('hover:enter');
    reqs.pop().ok({id:25,title:'Film',runtime:99,credits:{cast:[{name:'One'}]}});
    assert.ok(film.render().children[0].find('.lc-content').children[0].markup.indexOf('99 мин') >= 0);
    film.destroy();
    reqs = [];
    var find = launch({cinema_page:'search',cinema_query:'bynthcntkkfh'});
    reqs[0].ok({results:[]});
    assert.equal(decodeURIComponent(reqs[1].params.query),'интерстеллар');
    reqs[1].ok({results:[]});
    assert.equal(reqs.length,2,'only one layout correction');
    var panel = find.render().children[0].find('.lc-content');
    panel.find('.lc-search-input').val('Nolan').trigger('input');
    reqs[2].ok({results:[{name:'Nolan',media_type:'person',known_for:[{id:1,title:'Film',media_type:'movie'}]}]});
    assert.ok(panel.find('.lc-search-results').children[0].children[0].markup.indexOf('Film') >= 0);
    panel.find('.lc-search-input').val('Director').trigger('input');
    reqs[3].ok({results:[{id:7,name:'Director',media_type:'person',known_for:[]}]});
    panel.find('.lc-search-results').children[0].trigger('hover:enter');
    var people = launch(pushed.pop());
    assert.equal(reqs[4].path, 'person/7/combined_credits');
    var work = {id:5,media_type:'movie',title:'Directed',job:'Director'};
    reqs[4].ok({cast:[work],crew:[work,{id:6,media_type:'movie',title:'Other',job:'Producer'}]});
    var personGrid = people.render().children[0].find('.lc-content').children[1];
    assert.equal(personGrid.children.length, 1, 'filmography removes duplicates and unrelated jobs');
    people.destroy(); find.destroy();
    Lampa.Api.sources.tmdb.get = oldApi;
    Lampa.Select = oldSelect;
    delete Lampa.Storage; delete Lampa.Timeline;
})();
(function fastScroll() {
    var oldApi = Lampa.Api.sources.tmdb.get, oldTimeout = context.setTimeout, oldClear = context.clearTimeout;
    var oldUpdate = Scroll.prototype.update, updates = 0, images = [], logos = [], timers = [], oldActive = active, oldControls = controls;
    Lampa.Api.sources.tmdb.get = function (path, params, done) {
        if (/\/images$/.test(path)) { logos.push(path); return done({logos:[]}); }
        var entries = [];
        for (var i = 1; i <= 10; i++) entries.push({id:i,title:'Title ' + i,backdrop_path:'/art-' + i,poster_path:'/p-' + i});
        done({results:entries});
    };
    var oldPlatform = Lampa.Platform;
    Lampa.Platform = {tv:function () { return true; }};
    var test = new components.lampa_cinema_home();
    active = test.activity = {loader:function () {},toggle:function () {}};
    test.create(); test.start();
    var root = test.render().children[0], panel = root.find('.lc-content');
    var items = panel.children[0].find('.lc-strip').children;
    context.window.innerWidth = 1920; context.window.innerHeight = 1080;
    context.window.Image = function () {images.push(this);};
    context.setTimeout = function (fn, delay) {timers.push({fn:fn,delay:delay,due:now + delay}); return timers.length;};
    context.clearTimeout = function (id) {if (timers[id-1]) timers[id-1].cancelled = true;};
    Scroll.prototype.update = function () {updates++;};
    var section = {parentNode:panel[0],offsetTop:280};
    logos = [];
    var previousDate = context.Date, now = 1000;
    context.Date = {now:function () {return now;}};
    var stripNode = panel.children[0].find('.lc-strip')[0];
    stripNode.scrollLeft = 320;
    for (var i = 0; i < 10; i++) {
        now += 60;
        flush(now);
        items[i][0].parentNode = section;
        items[i].trigger('hover:focus');
        assert.equal(items[i].classes.focus,true);
        assert.equal(timers[timers.length - 1].delay,i ? 160 : 70);
        if (!i) assert.equal(stripNode.scrollLeft,0);
        if (i) assert.equal(items[i-1].classes.focus,false);
    }
    function flush(until) {
        timers.slice().forEach(function (t) {
            if (!t.cancelled && !t.done && t.delay < 500 && (until === undefined || t.due <= until)) {
                t.done = true;
                t.fn();
            }
        });
    }
    flush(now + 159);
    assert.equal(images.length,0);
    assert.equal(logos.length,0);
    flush();
    console.log('10 rapid moves: backdrops=' + images.length + ', logo requests=' + logos.length + ', outer updates=' + updates);
    assert.equal(images.length,1);
    assert.ok(/art-10$/.test(images[0].src));
    assert.deepEqual(logos,['movie/10/images']);
    assert.equal(updates,1);
    assert.equal(root.find('.lc-title').value,'Title 10');
    assert.ok(root.hasClass('lc-tv-scroll'));
    var css = fs.readFileSync(path.join(__dirname, '../src/styles.css'), 'utf8');
    assert.ok(css.indexOf('.lc.lc-tv-scroll:not(.lc-inner) .lc-content{scroll-behavior:auto!important}') > css.lastIndexOf('scroll-behavior:smooth'));
    var other = panel.children.filter(function (section) {return section.markup.indexOf('lc-mood') >= 0;})[0].find('.lc-strip').children[0];
    other[0].parentNode = {parentNode:panel[0],offsetTop:620};
    other.trigger('hover:focus');
    assert.equal(panel[0].scrollTop,620,'changing rows still scrolls the inner panel');
    assert.equal(updates,1,'vertical moves do not reset outer scroll');
    now += 500;
    items[2].trigger('hover:focus');
    assert.equal(timers[timers.length - 1].delay,70,'single move after a pause');
    if (previousDate) context.Date = previousDate; else delete context.Date;
    assert.equal(panel[0].scrollTop,280);
    items[2].trigger('hover:enter');
    assert.equal(pushed.pop().id,3,'OK opens the focused card before the preview delay');
    images[0].onload();
    assert.ok(!/art-10/.test(root.find('.lc-hero__image').styles['background-image'] || ''));
    items[3].trigger('hover:focus');
    root.find('.lc-nav__item').items[0].trigger('hover:focus');
    flush();
    assert.equal(images.length,1,'returning to navigation cancels pending card work');
    items[5].trigger('hover:focus');
    flush();
    images[1].onerror();
    timers.filter(function (t) {return t.delay===650 && !t.cancelled;}).forEach(function (t) {t.fn();});
    assert.equal(root.find('.lc-title').value,'Title 6');
    assert.equal(root.find('.lc-hero__image').styles['background-image'],'none','failed artwork never leaves the previous film behind');
    items[4].trigger('hover:focus');
    test.pause(); flush();
    assert.equal(images.length,2,'leaving the page cancels pending previews');
    test.destroy();
    delete context.window.innerWidth; delete context.window.innerHeight; delete context.window.Image;
    context.setTimeout = oldTimeout; context.clearTimeout = oldClear;
    Scroll.prototype.update = oldUpdate; Lampa.Api.sources.tmdb.get = oldApi;
    active = oldActive; controls = oldControls; Lampa.Platform = oldPlatform;
})();
(function tvPosterWindow() {
    var oldApi = Lampa.Api.sources.tmdb.get, oldPlatform = Lampa.Platform, oldActive = active, oldControls = controls;
    var observed, notify, disconnected, sequence;
    Lampa.Platform = {tv:function () {return true;}};
    context.window.innerWidth = 1920; context.window.innerHeight = 1080;
    Lampa.Api.sources.tmdb.get = function (path, params, done) {
        if (/\/images$/.test(path)) return done({logos:[]});
        var cards = [];
        for (var i = 0; i < 10; i++) {
            var id = ++sequence;
            cards.push({id:id,title:'Film ' + id,poster_path:'/poster-' + id,backdrop_path:'/art-' + id,vote_average:9,vote_count:1000});
        }
        done({results:cards});
    };
    function launch() {
        sequence = 0;
        var home = new components.lampa_cinema_home();
        active = home.activity = {loader:function () {},toggle:function () {}};
        home.create(); home.start();
        var rows = home.render().children[0].find('.lc-content').children;
        function count() {
            var total = 0;
            rows.forEach(function (row) {
                row.find('.lc-strip').children.forEach(function (item) {
                    if (/lc-continue-art[^>]+ src=/.test(item.markup) || item.find('.lc-continue-art').attr('src')) total++;
                });
            });
            return total;
        }
        return {home:home,rows:rows,count:count};
    }
    var fallback = launch(), all = fallback.count();
    fallback.home.destroy();
    context.window.IntersectionObserver = function (callback) {
        observed = []; notify = callback;
        this.observe = function (node) {observed.push(node);};
        this.unobserve = function (node) {observed.splice(observed.indexOf(node),1);};
        this.disconnect = function () {disconnected = true;};
    };
    var tv = launch(), initial = tv.count();
    console.log('TV poster URLs at creation: fallback=' + all + ', observed=' + initial);
    assert.ok(initial >= 20 && initial < all);
    function near(node) { notify([{target:node,isIntersecting:true}]); }
    var first = observed[0], last = observed[observed.length-1];
    notify([{target:first,isIntersecting:false,intersectionRatio:0}]);
    assert.equal(tv.count(),initial);
    near(first); near(first);
    assert.equal(tv.count(),initial + 10);
    var row = tv.rows.filter(function (section) {return section[0] === last;})[0];
    row.find('.lc-strip').children[0].trigger('hover:focus');
    assert.equal(tv.count(),initial + 20,'focus covers jumps before observer delivery');
    observed.slice().forEach(near);
    assert.equal(tv.count(),all);
    tv.home.destroy();
    assert.ok(disconnected);
    context.window.IntersectionObserver = function () {
        var seen = 0;
        this.observe = function () { if (++seen === 2) throw new Error('incomplete TV implementation'); };
        this.disconnect = function () {};
    };
    var partial = launch();
    assert.equal(partial.count(),all,'recover queued and future rows if observing fails');
    partial.home.destroy();
    delete context.window.IntersectionObserver;
    delete context.window.innerWidth; delete context.window.innerHeight;
    Lampa.Api.sources.tmdb.get = oldApi; Lampa.Platform = oldPlatform; active = oldActive; controls = oldControls;
})();
(function tvPerformance() {
    var oldActive = active, oldControls = controls, oldPlatform = Lampa.Platform, oldGet = Lampa.Api.sources.tmdb.get;
    var oldFind = Fake.prototype.find, oldStorage = Lampa.Storage, images = [], clock = 100;
    Fake.prototype.find = function (name) {
        var el = oldFind.call(this,name);
        if (name === '.lc-continue-art' && !el[0].tagName) {
            el[0].tagName = 'IMG';
            images.push(el[0]);
        }
        return el;
    };
    Lampa.Storage = {get:function (key,d) {return key === 'lc_meter' ? true : d;}};
    context.window.performance = {now:function () {return clock;}};
    function inFlight() {return images.filter(function (item) {return !!item.onload;});}
    var seq = 0, frames = {}, frameId = 0, oldNav = context.Navigator.focus;
    var posterTimeouts=[], defaultTimer=context.setTimeout;
    context.setTimeout=function (fn, delay) {
        if (delay===15000) {posterTimeouts.push(fn);return 1234;}
        return defaultTimer(fn,delay);
    };
    Lampa.Platform = {tv:function () {return true;}};
    context.window.innerWidth = 1920; context.window.innerHeight = 1080;
    context.window.requestAnimationFrame = function (fn) { frames[++frameId] = fn; return frameId; };
    context.window.cancelAnimationFrame = function (id) {delete frames[id];};
    function frame() {clock+=100; var work = frames; frames = {}; Object.keys(work).forEach(function (k) {work[k](frameId*16);});}
    Lampa.Api.sources.tmdb.get = function (path, params, done) {
        if (/\/images$/.test(path)) return done({logos:[]});
        var list = [];
        for (var i = 0; i < 10; i++) {
            var id = ++seq;
            list.push({id:id,title:'Title '+id,poster_path:'/p'+id,backdrop_path:'/b'+id,vote_average:9,vote_count:1500});
        }
        done({results:list});
    };
    var test = new components.lampa_cinema_home();
    active = test.activity = {loader:function () {},toggle:function () {}};
    test.create(); test.start();
    var root = test.render().children[0], rows = root.find('.lc-content').children;
    function cards(i) {return rows[i].find('.lc-strip').children;}
    function count() {return rows.reduce(function (sum,r,i) {return sum+cards(i).filter(function (x) {return !!x.cinemaKey;}).length;},0);}
    var initial = count(), max = initial, at;
    var oldSet = Lampa.Controller.collectionSet, scans = 0;
    Lampa.Controller.collectionSet = function () {scans++;};
    var firstCard = cards(0)[0];
    assert.equal(images.length,30,'distant artwork is deferred');
    assert.equal(inFlight().length,4);
    inFlight()[0].onload();
    assert.equal(inFlight().length,4,'queue refills a free slot');
    var meter = body.children.filter(function (child) {return /lc-meter/.test(child.markup);}).pop();
    for (var tick=0;tick<12;tick++) frame();
    assert.match(meter.value,/10 FPS/);
    context.Navigator.focus = function (node) {
        var found;
        rows.forEach(function (r,i) {cards(i).forEach(function (item) {if (item[0] === node) {found = item; at = i;}});});
        assert.ok(found,'remote target must be mounted');
        found.trigger('hover:focus');
    };
    for (var k=0;k<rows.length;k++) {
        controls.down(); assert.equal(at,k); frame(); max=Math.max(max,count());
    }

    var end = count();
    var focused=cards(at)[0].find('.lc-continue-art')[0];
    assert.ok(!focused.src,'focused poster queued behind four slow requests');
    var stalled=images[1], lateLoad=stalled.onload;
    posterTimeouts[1]();
    assert.ok(focused.src,'next free slot serves the newly focused row');
    assert.equal(inFlight().length,4);
    for (k=rows.length-2;k>=0;k--) {controls.up();assert.equal(at,k);}
    frame();
    for (var repeat=0;repeat<30;repeat++) {
        controls.down(); frame(); assert.equal(at,1);
        controls.up(); frame(); assert.equal(at,0);
    }
    var navBeforeTiming = context.Navigator.focus;
    context.Navigator.focus = function (node) {clock += 47; navBeforeTiming(node);};
    controls.down(); controls.up();
    context.Navigator.focus = navBeforeTiming;
    for (var sampleIndex=0;sampleIndex<11;sampleIndex++) {
        frame();
        if (/Фокус: 47 мс/.test(meter.value)) break;
    }
    assert.match(meter.value,/Фокус: 47 мс/,'meter labels measured synchronous focus work');
    clock += 2100; frame();
    assert.match(meter.value,/Макс: 2200 мс/);
    console.log('TV collectionSet calls='+scans+', same first card='+(firstCard === cards(0)[0])+', poster bindings='+images.length);
    assert.equal(initial,90);
    assert.equal(max,initial);
    assert.equal(end,initial);
    assert.strictEqual(cards(0)[0],firstCard,'vertical navigation reuses the same card');
    assert.ok(scans <= 1,'no collection rebuild on every row change');
    assert.equal(images.length,90,'no duplicate poster bindings');

    Lampa.Controller.collectionSet = oldSet;
    controls.right(); cards(0)[1].trigger('hover:enter');
    assert.equal(pushed.pop().id,2,'returning to the row opens its original film');
    console.log('TV mounted film cards: initial='+initial+', peak after frames='+max+', last='+end);
    var attempts=0;
    while (!stalled.onload && inFlight().length && attempts++<100) inFlight()[0].onload();
    assert.ok(stalled.onload,'one retry for a timed out poster');
    lateLoad();
    assert.ok(stalled.onload,'stale completion cannot release a retry slot');
    posterTimeouts[posterTimeouts.length-1]();
    for (var drain=0;drain<100 && inFlight().length;drain++) inFlight()[0].onload();
    assert.equal(inFlight().length,0);
    assert.equal(posterTimeouts.length,91,'one retry for 90 posters, no infinite retries');
    context.setTimeout=defaultTimer;
    test.pause(); frame();
    assert.equal(Object.keys(frames).length,0);
    test.destroy(); frame();
    assert.equal(inFlight().length,0);
    Fake.prototype.find = oldFind;
    Lampa.Storage = oldStorage;
    delete context.window.performance;
    assert.equal(Object.keys(frames).length,0);
    delete context.window.innerWidth;delete context.window.innerHeight;
    delete context.window.requestAnimationFrame; delete context.window.cancelAnimationFrame;
    context.Navigator.focus=oldNav; active=oldActive;controls=oldControls;Lampa.Platform=oldPlatform;Lampa.Api.sources.tmdb.get=oldGet;
})();
(function artworkAndReturn() {
    var oldActive = active, oldControls = controls, oldStorage = Lampa.Storage, oldTimeline = Lampa.Timeline;
    var oldGet = Lampa.Api.sources.tmdb.get, time = 800000, profile = 'artwork-a', enabled = true, calls = 0, reverse = false;
    context.Date = {now:function () {return time;}};
    Lampa.Timeline = {filename:function () {return profile;}};
    Lampa.Storage = {get:function (name, value) {return name === 'lc_cache' ? enabled : value;}};
    Lampa.Api.sources.tmdb.get = function (url, params, ok, fail) {
        if (/\/images$/.test(url)) {
            calls++;
            if (calls === 1) return fail();
            return ok({logos:[{iso_639_1:'ru',file_path:'/film-logo.png'}]});
        }
        oldGet(url, params, function (data) {
            if (reverse && url === 'trending/all/day') data.results.reverse();
            ok(data);
        });
    };
    function launch() {
        var c = new components.lampa_cinema_home();
        active = c.activity = {loader:function () {},toggle:function () {}};
        c.create(); c.start();
        return c;
    }
    function visit() {
        var c = launch();
        var logo = c.render().children[0].find('.lc-hero__logo').attr('src');
        c.destroy();
        return logo;
    }
    // A failed request must not poison later visits.
    visit();
    var second = visit(), requestsBefore = calls;
    assert.ok(/film-logo/.test(second));
    assert.equal(visit(),second);
    assert.equal(calls,requestsBefore,'warm opening reuses paths across component lifetimes');
    time += 300001;
    visit(); assert.ok(calls > requestsBefore,'expired paths refreshed');
    requestsBefore = calls; profile = 'artwork-b';
    visit(); assert.ok(calls > requestsBefore,'independent profile');
    requestsBefore = calls; enabled = false;
    visit(); assert.ok(calls > requestsBefore,'cache setting respected');
    var home = launch(), panel = home.render().children[0].find('.lc-content');
    function ranked() {return panel.children[0].find('.lc-strip').children;}
    var selected = ranked()[1];
    selected.trigger('hover:focus');
    panel.children[0].find('.lc-strip')[0].scrollLeft = 420;
    home.pause(); time += 300001; home.start(); controls.toggle();
    assert.equal(panel.children[0].find('.lc-strip')[0].scrollLeft,420,'same film restores horizontal offset');
    assert.strictEqual(lastCollectionFocus,ranked()[1]);
    home.pause(); time += 300001; reverse = true;
    home.start(); controls.toggle();
    assert.notStrictEqual(ranked()[0],selected);
    assert.equal(ranked()[0].cinemaKey,selected.cinemaKey);
    assert.equal(panel.children[0].find('.lc-strip')[0].scrollLeft,0,'new rank ignores stale horizontal offset');
    assert.strictEqual(lastCollectionFocus,ranked()[0],'return tracks film even if its rank changed');
    home.pause(); profile = 'artwork-c'; home.start(); controls.toggle();
    assert.notStrictEqual(lastCollectionFocus,ranked()[0],'never carry selection into a different profile');
    home.destroy();
    delete context.Date; Lampa.Timeline = oldTimeline; Lampa.Storage = oldStorage;
    Lampa.Api.sources.tmdb.get = oldGet; active = oldActive; controls = oldControls;
})();
var snapshotHistory = [];
var snapshotClock = 1000000;
context.Date = { now: function () { return snapshotClock; } };
Lampa.Favorite = {
    get: function (options) { return options.type === 'history' ? snapshotHistory.slice() : []; },
    continues: function (type) { return type === 'movie' ? snapshotHistory.slice() : []; }
};
var snapshotHome = new components.lampa_cinema_home();
active = snapshotHome.activity = { loader: function () {}, toggle: function () {} };
snapshotHome.create(); snapshotHome.start(); snapshotHome.pause();
var requestsBeforeHistoryChange = requests.length;
snapshotHistory.push({ id: 912, title: 'Новый просмотр', source: 'tmdb' });
snapshotHome.start();
assert.ok(requests.length > requestsBeforeHistoryChange, 'changed history refreshes the home data');
assert.ok(snapshotHome.render().children[0].find('.lc-content').children.some(function (row) { return row.markup && row.markup.indexOf('Продолжить просмотр') >= 0; }), 'new viewing history appears on return');
snapshotHome.pause();
var requestsBeforeExpiry = requests.length;
snapshotClock += 300001;
snapshotHome.start();
assert.ok(requests.length > requestsBeforeExpiry, 'old home data refreshes after five minutes');
snapshotHome.destroy();
delete Lampa.Favorite;
delete context.Date;
var navFocusedPage = new components.lampa_cinema_home({ cinema_page: 'search', cinema_nav_focus: true, cinema_transition: 'next' });
active = navFocusedPage.activity = { loader: function () {}, toggle: function () {} };
navFocusedPage.create(); navFocusedPage.start(); controls.toggle();
assert.strictEqual(lastCollectionFocus, navFocusedPage.render().children[0].find('.lc-nav__item').items[1], 'new tab starts with focus on its selected navigation item');
navFocusedPage.destroy();

(function largeSeriesHistory() {
    var favorite=Lampa.Favorite, storage=Lampa.Storage, timeline=Lampa.Timeline, utils=Lampa.Utils, originalActive=active;
    var list=[], reads=0, links=0, fallback={};
    for (var n=1;n<=120;n++) {
        list.push({id:n,name:'Series '+n,original_name:'series'+n,first_air_date:'2024-01-01'});
        fallback['series'+n]={season:1,episode:2};
    }
    Lampa.Utils={hash:function (name) {return name;}};
    Lampa.Favorite={get:function (q) {return q.type==='history'?list:[];},continues:function () {return [];}};
    Lampa.Storage={get:function (key,d) {if (key==='online_watched_last') {reads++;return fallback;} return d;}};
    Lampa.Timeline={filename:function () {return 'series_test';},link:function (c) {links++;return {card:'tv_'+c.id};},
        watchedEpisode:function () {return {time:100,duration:1000,percent:10};}};
    var home=new components.lampa_cinema_home();
    active=home.activity={loader:function () {},toggle:function () {}};
    home.create();
    console.log('120 series: online history reads='+reads+', timeline links='+links);
    assert.equal(reads,1,'online history snapshot is shared by the two series rows');
    assert.ok(links<=360,'only one series classification pass');
    assert.ok(home.render().children[0].find('.lc-content').children.some(function (row) {
        return /первом сезоне/.test(row.markup);
    }),'first season row is preserved');
    home.destroy();
    Lampa.Favorite=favorite;Lampa.Storage=storage;Lampa.Timeline=timeline;Lampa.Utils=utils;active=originalActive;
})();

var movieHistory = { id: 21, title: 'Unfinished film', original_title: 'Unfinished', poster_path: '/21.jpg', source: 'tmdb' };
var seriesHistory = { id: 22, name: 'Unfinished series', original_name: 'Unfinished Series', first_air_date: '2024-01-01', backdrop_path: '/series-wide.jpg', source: 'tmdb' };
var finishedHistory = { id: 23, title: 'Finished film', original_title: 'Finished', poster_path: '/23.jpg', source: 'tmdb' };
Lampa.Favorite = {
    continues: function (type) { return type === 'movie' ? [movieHistory, finishedHistory] : type === 'tv' ? [seriesHistory] : []; },
    get: function () { return [seriesHistory, null, {id:21,name:'Unrelated TV series',first_air_date:'2022'}, finishedHistory, movieHistory]; }
};
var timelineReads = 0;
Lampa.Storage = { get: function (name, fallback) { if (name === 'test_timeline') { timelineReads++; return { a: { card: 'tv_22', season: 2, episode: 3, percent: 40, time: 600, duration: 3600, updated: 10 }, b: { card: 'tv_22', season: 3, episode: 4, percent: 50, time: 1200, duration: 3600, updated: 20 }, c: { card: 'movie_23', percent: 100, time: 6000, duration: 6000, updated: 30 } }; } return fallback; } };
Lampa.Timeline = { watched: function () { return 42; }, filename: function () { return 'test_timeline'; }, link: function (card) { return { card: (card.original_name ? 'tv_' : 'movie_') + card.id }; } };
var stillRequests = 0, originalGet = Lampa.Api.sources.tmdb.get;
Lampa.Api.sources.tmdb.get = function (url, params, success) { if (url === 'tv/22/season/3/episode/4') { stillRequests++; success({ still_path: '/episode.jpg' }); } else originalGet(url, params, success); };
var personal = new components.lampa_cinema_home();
active = personal.activity = { loader: function () {}, toggle: function () {} };
personal.create();
assert.equal(timelineReads, 1, 'viewing progress is read once for the whole continue row');
var historyRow = personal.render().children[0].find('.lc-content').children[0];
var historyCards = historyRow.find('.lc-strip').children;
assert.ok(historyRow.markup.indexOf('Продолжить просмотр') >= 0);
assert.equal(historyCards.length, 2, 'finished movies are excluded without removing unfinished entries');
assert.ok(historyCards[0].markup.indexOf('Unfinished series') >= 0, 'history order is preserved across media types');
assert.ok(historyCards[1].markup.indexOf('width:42%') >= 0, 'known film progress appears on the card');
assert.ok(historyCards[0].markup.indexOf('Сезон 3 · Серия 4') >= 0, 'latest known episode is displayed');
assert.ok(historyCards[0].markup.indexOf('Осталось 40 мин') >= 0, 'remaining time uses saved duration and position');
assert.ok(historyCards[0].markup.indexOf('width:50%') >= 0, 'series progress is displayed');
assert.equal(historyCards[0].find('.lc-continue-art').attr('src'), 'https://images.example//episode.jpg', 'episode artwork is used when available');
assert.ok(historyCards[0].markup.indexOf('lc-taste-badge') < 0 && historyCards[0].markup.indexOf('lc-kind') < 0 && historyCards[0].markup.indexOf('lc-rating') < 0, 'continue cards have no decorative badges');
var watchDialog;
Lampa.Select = {show:function (options) { watchDialog = options; }};
historyCards[0].trigger('hover:long');
assert.ok(watchDialog.items.some(function (item) {return item.action === 'watched' && item.title.includes('С3 Э4');}));
watchDialog.onSelect(watchDialog.items.filter(function (item) {return item.action==='deep';})[0]);
watchDialog.onSelect(watchDialog.items.filter(function (item) {return item.number===3;})[0]);
watchDialog.onSelect(watchDialog.items.filter(function (item) {return item.all;})[0]);
var enhanced=pushed.pop();
assert.equal(enhanced.component,'torrents');
assert.equal(enhanced.search,'Unfinished Series S03');
assert.equal(enhanced.cinema_deep,true);
assert.equal(enhanced.cinema_target.season,3);
historyCards[1].trigger('hover:long');
assert.ok(watchDialog.items.some(function (item) {return item.title === 'Отметить просмотренным';}));
assert.ok(watchDialog.items.some(function (item) {return item.action === 'forget';}));
personal.start();
historyCards[1].trigger('hover:focus');
var historyParent = personal.render().children[0].find('.lc-content');
var untouchedRow = historyParent.children[1], priorCalls = requests.length;
function bindHistoryRow(row) {
    if (!row.markup) return;
    row.before = function (other) {
        historyParent.children.splice(historyParent.children.indexOf(other), 1);
        historyParent.children.splice(historyParent.children.indexOf(row), 0, other);
    };
    row.remove = function () { historyParent.children.splice(historyParent.children.indexOf(row), 1); };
}
var appendSection = historyParent.append;
historyParent.append = function (row) { bindHistoryRow(row); return appendSection.call(this, row); };
historyParent.children.forEach(bindHistoryRow);
personal.pause();
var storageRead = Lampa.Storage.get;
Lampa.Storage.get = function (key, fallback) {
    var data = storageRead(key, fallback);
    if (key === 'test_timeline') data.film = {card:'movie_21',time:480,duration:600,percent:80,updated:200};
    return data;
};
personal.start(); controls.toggle();
var refreshedCards = historyParent.children[0].find('.lc-strip').children;
assert.equal(requests.length, priorCalls, 'progress-only resume makes no catalogue requests');
assert.equal(stillRequests, 1, 'episode art survives a progress refresh');
assert.strictEqual(untouchedRow, historyParent.children[1], 'unrelated rows keep their DOM');
assert.ok(refreshedCards[1].markup.indexOf('width:80%') >= 0);
assert.strictEqual(lastCollectionFocus, refreshedCards[1], 'restore focus to the same film');
var moviePercent = 80, episodePercent = 50;
Lampa.Storage.get = function (key, fallback) {
    var data = storageRead(key, fallback);
    if (key === 'test_timeline') {
        data.film = {card:'movie_21',time:moviePercent * 6,duration:600,percent:moviePercent,updated:201};
        data.b.percent = episodePercent; data.b.time = episodePercent * 36;
    }
    return data;
};
personal.pause(); moviePercent = 100; episodePercent = 100; personal.start();
assert.strictEqual(historyParent.children[0], untouchedRow, 'last completed title removes the row');
controls.toggle();
assert.strictEqual(lastCollectionFocus, untouchedRow.find('.lc-strip').children[1], 'focus falls back to the next visible row');
personal.pause(); moviePercent = 45; personal.start();
assert.ok(historyParent.children[0].markup.indexOf('Продолжить просмотр') >= 0);
assert.strictEqual(historyParent.children[1], untouchedRow, 'returning row keeps its slot');
assert.equal(requests.slice(priorCalls).filter(function (url) { return url !== 'tv/22'; }).length, 0);
seriesHistory.last_episode_to_air = { season_number:3, episode_number:5 };
personal.pause(); episodePercent = 99; personal.start();
assert.ok(historyParent.children[0].find('.lc-strip').children[0].markup.indexOf('Сезон 3 · Серия 5') >= 0);
assert.ok(historyParent.children.some(function (el) {return el.markup && el.markup.indexOf('Новые серии') >= 0;}));
personal.pause(); episodePercent = 70; personal.start();
assert.ok(!historyParent.children.some(function (el) {return el.markup && el.markup.indexOf('Новые серии') >= 0;}));
delete seriesHistory.last_episode_to_air;
Lampa.Storage.get = storageRead;
delete Lampa.Select;
personal.destroy();
Lampa.Api.sources.tmdb.get = originalGet;
delete Lampa.Favorite;
delete Lampa.Timeline;
delete Lampa.Storage;

var callbacks = [];
Lampa.Api.sources.tmdb.get = function (url, params, success, failure) { callbacks.push({ url: url, success: success, failure: failure }); };
var offline = new components.lampa_cinema_home();
active = offline.activity = { loader: function () {}, toggle: function () {} };
offline.create();
assert.equal(callbacks.length, 9, 'all catalogue requests start without serial timeouts');
callbacks.forEach(function (request) { request.failure(); });
var offlineContent = offline.render().children[0].find('.lc-content');
assert.ok(offlineContent.children.some(function (child) { return typeof child === 'string' && child.indexOf('Некоторые подборки') >= 0; }), 'network errors produce a visible retry state');
offline.destroy();

callbacks = [];
var batchedToggles = 0, batchedLoaders = [];
var batched = new components.lampa_cinema_home();
active = batched.activity = { loader: function (value) { batchedLoaders.push(value); }, toggle: function () { batchedToggles++; } };
batched.create();
var batchedContent = batched.render().children[0].find('.lc-content');
callbacks[1].success({ results: [{ id: 1002, title: 'Вторая подборка' }] });
assert.equal(batchedContent.children.length, 0, 'later rows wait for earlier rows to preserve order');
callbacks[0].success({ results: [{ id: 1001, title: 'Первая подборка' }] });
callbacks[2].success({ results: [{ id: 1100, title: 'Поздняя подборка' }] });
callbacks[3].success({ results: [{ id: 1101, name: 'Поздний сериал' }] });
callbacks.slice(4, -1).forEach(function (request) { request.success({ results: [] }); });
assert.equal(batchedContent.children.length, 0, 'no partial home while one request is outstanding');
assert.deepEqual(batchedLoaders, [true]);
assert.equal(batchedToggles, 0);
callbacks[callbacks.length - 1].failure();
assert.deepEqual(batchedLoaders, [true, false], 'release once after final failure');
assert.equal(batchedToggles, 1);
assert.ok(batchedContent.children[0].markup.indexOf('Топ-10 сегодня') >= 0, 'first row keeps its position');
assert.ok(batchedContent.children[1].markup.indexOf('Новинки кино') >= 0, 'ready rows keep their configured order');
var previousCollectionSet = Lampa.Controller.collectionSet, previousNavigatorFocus = context.Navigator.focus;
var previousCollectionAppend = Lampa.Controller.collectionAppend, previousControllerEnabled = Lampa.Controller.enabled;
var registeredElements = [], collectionSetCalls = 0;
Lampa.Controller.collectionSet = function () {
    collectionSetCalls++;
    registeredElements = [];
    batchedContent.children.forEach(function (section) {
        if (section.markup && section.markup.indexOf('lc-row') >= 0) section.find('.lc-strip').children.forEach(function (item) { registeredElements.push(item[0]); });
    });
};
context.Navigator.focus = function (item) { if (registeredElements.indexOf(item) >= 0) lastNavigationFocus = item; };
batched.start();
controls.toggle();
var batchedMood = batchedContent.children.filter(function (section) { return section.markup && section.markup.indexOf('lc-mood') >= 0; })[0];
batchedMood.find('.lc-strip').children[0].trigger('hover:focus');
var lateRow = batchedContent.children.filter(function (section) { return section.markup && section.markup.indexOf('Популярные фильмы') >= 0; })[0];
controls.down();
assert.strictEqual(lastNavigationFocus, lateRow.find('.lc-strip').children[0][0], 'remote navigation reaches a row in the completed catalogue');
lateRow.find('.lc-strip').children[0].trigger('hover:focus');
var lateSeries = batchedContent.children.filter(function (section) { return section.markup && section.markup.indexOf('Популярные сериалы') >= 0; })[0];
controls.down();
assert.strictEqual(lastNavigationFocus, lateSeries.find('.lc-strip').children[0][0], 'remote navigation reaches the next row');
callbacks[2].failure();
assert.equal(batchedToggles, 1, 'duplicate callbacks cannot reopen home');
batched.destroy();
Lampa.Controller.collectionSet = previousCollectionSet;
Lampa.Controller.collectionAppend = previousCollectionAppend;
Lampa.Controller.enabled = previousControllerEnabled;
context.Navigator.focus = previousNavigatorFocus;

callbacks = [];
Lampa.Favorite = {
    continues: function (type) { return type === 'movie' ? [{ id: 1234, title: 'Ранний просмотр' }] : []; },
    get: function (options) { return options.type === 'history' ? [{ id: 1234, title: 'Ранний просмотр' }] : []; }
};
var earlyHistory = new components.lampa_cinema_home();
active = earlyHistory.activity = { loader: function () {}, toggle: function () {} };
var deadlines = [];
context.setTimeout = function (fn, delay) { if (delay === 12000) deadlines.push(fn); else return originalTimeout(fn, delay); };
earlyHistory.create();
context.setTimeout = originalTimeout;
assert.equal(earlyHistory.render().children[0].find('.lc-content').children.length, 0, 'history waits for catalogue');
deadlines.forEach(function (expire) { expire(); });
assert.ok(earlyHistory.render().children[0].find('.lc-content').children[0].markup.indexOf('Продолжить просмотр') >= 0, 'history remains available after network timeout');
earlyHistory.destroy();
delete Lampa.Favorite;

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
var catalogGet = Lampa.Api.sources.tmdb.get, slowFilters = [];
Lampa.Api.sources.tmdb.get = function (url, params, success, failure) {
    slowFilters.push({ params:params, success:success, failure:failure });
};
filterDialog.onSelect({ value: '2021' });
filterControls().children[0].trigger('hover:enter');
filterDialog.onSelect({ value: '2022' });
assert.equal(slowFilters.length, 2, 'last selection starts a new request immediately');
slowFilters[1].success({results:[{id:2222,title:'Latest result'}]});
slowFilters[0].success({results:[{id:1111,title:'Stale result'}]});
slowFilters[0].failure();
var filterContent = filtered.render().children[0].find('.lc-content');
var filterGrids = filterContent.children.filter(function (el) { return el.markup && el.markup.indexOf('lc-grid') >= 0; });
assert.equal(filterGrids.length, 1, 'stale responses cannot append a grid');
assert.ok(filterGrids[0].children[0].markup.indexOf('Latest result') >= 0);
assert.ok(filterControls().children[0].markup.indexOf('2022') >= 0);
Lampa.Api.sources.tmdb.get = catalogGet;
filterControls().children[0].trigger('hover:enter');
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
stack = [{component:'lampa_cinema_home'},{component:'full'},{component:'person'}];
assert.equal(Lampa.Api.full({id:456,method:'movie'}),false,'nested filmography stays inside Cinema');
assert.equal(Lampa.Api.full({id:123,method:'tv'}),false,'related series inherits Cinema');
assert.strictEqual(context.window.lampa_settings.dcma,restrictions);
assert.equal(Lampa.Api.full({id:123,method:'tv',cinema_native:true}),true);
stack.push({component:'main',cinema_native:true},{component:'full'});
assert.equal(Lampa.Api.full({id:456,method:'movie'}),true,'exiting to native Lampa restores default behavior');
stack=[];
var settingsBefore=context.window.lampa_settings;
context.window.lampa_settings=Object.freeze({dcma:restrictions});
assert.equal(Lampa.Api.full({id:456,method:'movie',cinema_origin:true}),true,'immutable host settings do not crash the card');
context.window.lampa_settings=settingsBefore;
Lampa.Storage = { get: function (name, fallback) { return fallback; } };
var startupScreen = new components.lampa_cinema_home({ cinema_page: 'categories' });
var startupSlide = { loader: function () {}, toggle: function () {}, component: startupScreen };
active = startupScreen.activity = startupSlide;
stack = [{ component: 'lampa_cinema_home', activity: startupSlide }];
var originalCollectionFocus = Lampa.Controller.collectionFocus, startupFocuses = 0;
var startupEnabled = Lampa.Controller.enabled;
Lampa.Controller.collectionFocus = function () { startupFocuses++; };
startupScreen.create(); startupScreen.start();
var focusesBeforeVisible = startupFocuses;
Lampa.Controller.enabled = function () { return { name: 'select' }; };
listeners.activity({ type: 'start', component: 'lampa_cinema_home', object: stack[0] });
assert.equal(startupFocuses, focusesBeforeVisible, 'startup does not steal focus from an open dialog');
Lampa.Controller.enabled = function () { return { name: 'content' }; };
listeners.activity({ type: 'start', component: 'lampa_cinema_home', object: stack[0] });
assert.equal(startupFocuses, focusesBeforeVisible + 1, 'focus is restored once the startup activity becomes visible');
listeners.activity({ type: 'start', component: 'lampa_cinema_home', object: stack[0] });
assert.equal(startupFocuses, focusesBeforeVisible + 1, 'visibility event does not repeatedly reset focus');
startupScreen.destroy();
Lampa.Controller.collectionFocus = originalCollectionFocus;
Lampa.Controller.enabled = startupEnabled;
stack = [{ component: 'lampa_cinema_home' }, { component: 'full', cinema_origin: true }];
listeners.activity({ type: 'start', component: 'full', object: stack[1] });
assert.equal(body.classes['lc-theme-active'], true, 'Cinema theme follows the native film card');
assert.equal(body.classes['lc-detail-active'], true, 'native film card receives scoped visual styling');
assert.equal(body.classes['lc-detail-tv'], false, 'ordinary desktop detail pages keep their existing layout');
Lampa.Platform = { tv: function () { return true; } };
listeners.activity({ type: 'start', component: 'full', object: stack[1] });
assert.equal(body.classes['lc-detail-tv'], true, 'TV detail page receives the landscape layout');
Lampa.Platform = { tv: function () { return false; }, is: function (name) { return name === 'android'; }, screen: function (name) { return name === 'tv'; } };
listeners.activity({ type: 'start', component: 'full', object: stack[1] });
assert.equal(body.classes['lc-detail-tv'], true, 'Android TV clients use the TV layout');
Lampa.Platform.screen = function () { return false; };
listeners.activity({ type: 'start', component: 'full', object: stack[1] });
assert.equal(body.classes['lc-detail-tv'], false, 'Android mobile pages do not receive the TV layout');
delete Lampa.Platform;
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
preferences.lc_layout.rows_hidden = ['__because','__episodes','__first','__later','__evening','__short','__gems','__continue', '__recommend', '__mood', 'trending/all/day', 'movie/now_playing', 'movie/popular', 'tv/popular', 'discover/movie', 'movie/upcoming'];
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

(function personalLibraryPerformance() {
    var oldActive=active, oldControls=controls, oldFav=Lampa.Favorite, oldPlatform=Lampa.Platform;
    var oldAppend=Fake.prototype.append, oldFocus=lastCollectionFocus, oldNav=context.Navigator.focus;
    var list=[], grid, appended=0;
    for (var i=0;i<500;i++) list.push({id:i+1,title:'Film '+(i+1)});
    Lampa.Favorite={get:function (options) {return options.type==='book'?list:[];}};
    Lampa.Platform={tv:function () {return true;}};
    Fake.prototype.append=function (x) {
        if (x && x.markup && x.markup.indexOf('lc-card selector')>=0) {appended++; grid=this;}
        return oldAppend.call(this,x);
    };
    var screen=new components.lampa_cinema_home({cinema_page:'personal_list',cinema_list:'book'});
    active=screen.activity={loader:function () {},toggle:function () {}};
    screen.create(); screen.start();
    assert.equal(appended,30);
    var initial=grid.children.slice(), first=initial[0];
    initial[8].trigger('hover:focus');
    appended=0;
    screen.pause(); screen.start(); controls.toggle();
    assert.equal(appended,0,'unchanged library does not append existing cards again');
    assert.strictEqual(lastCollectionFocus,initial[8]);
    screen.pause(); list.unshift(list.splice(8,1)[0]); screen.start(); controls.toggle();
    assert.strictEqual(grid.children[0],initial[8],'moving an item preserves the original control');
    assert.strictEqual(lastCollectionFocus,initial[8]);
    screen.pause(); list.shift(); screen.start(); controls.toggle();
    assert.strictEqual(lastCollectionFocus,first,'removed film selects its nearest neighbour');
    screen.pause(); list[0].title='Changed'; screen.start(); controls.toggle();
    assert.notStrictEqual(grid.children[0],first);
    assert.ok(grid.children[0].markup.indexOf('Changed')>=0);
    assert.strictEqual(grid.children[1],initial[1]);
    grid.children[24].trigger('hover:focus');
    assert.equal(grid.children.length,60,'near the edge the next slice becomes reachable');
    grid.children[30].trigger('hover:enter');
    assert.equal(pushed.pop().id,list[30].id);
    while (grid.children.length < list.length) {
        var before=grid.children.length;
        grid.children[before-1].trigger('hover:focus');
        assert.equal(grid.children.length,Math.min(list.length,before+30));
    }
    assert.equal(grid.children.length,499);
    screen.pause(); list=[]; screen.start(); controls.toggle();
    assert.equal(grid.children.length,0,'empty library does not leave stale controls');
    screen.destroy();
    Fake.prototype.append=oldAppend; Lampa.Platform=oldPlatform; Lampa.Favorite=oldFav;
    context.Navigator.focus=oldNav; lastCollectionFocus=oldFocus; active=oldActive;controls=oldControls;
    console.log('Library of 500: initial 30, unchanged return 0 new cards, reorder/deletion/paging passed.');
})();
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
var beforeTyping = Lampa.Controller.collectionSet, typingScans = 0;
Lampa.Controller.collectionSet = function () {typingScans++;};
keyboardListener({ key: 'в', preventDefault: function () {} });
keyboardListener({ key: 'о', preventDefault: function () {} });
assert.equal(typingScans,0,'no controller rescan for edits while results are empty');
Lampa.Controller.collectionSet = beforeTyping;
assert.equal(searchCalls.length, 2, 'each changed query schedules a search');
assert.equal(searchCalls[1].params.query, encodeURIComponent('во'));
context.window.innerWidth = 540;
searchCalls[1].success({ results: [{ id: 4, name: 'Новый результат', media_type: 'tv' }, {id: 105, title:'B',media_type:'movie'}, {id:106,title:'C',media_type:'movie'}] });
delete context.window.innerWidth;
searchCalls[0].success({ results: [{ id: 5, title: 'Устаревший результат', media_type: 'movie' }] });
var searchResults = searchContent.find('.lc-search-results');
assert.equal(searchResults.children.length, 1, 'stale responses cannot add results');
assert.ok(searchResults.children[0].children[0].markup.indexOf('Новый результат') >= 0);
search.start();
assert.equal(searchResults.children[0].styles['grid-template-columns'], 'repeat(2,minmax(0,1fr))');
searchResults.children[0].children[0].trigger('hover:focus');
controls.down();
assert.strictEqual(lastNavigationFocus, searchResults.children[0].children[2][0], 'down follows two-column search layout on narrow screens');
searchResults.children[0].children[0].trigger('hover:focus');
controls.left();
assert.strictEqual(lastNavigationFocus, searchContent.find('.lc-search-keyboard').children[0].children[0][0], 'returning from results focuses the top keyboard row');
controls.up();
assert.strictEqual(lastNavigationFocus, searchContent.find('.lc-search-keyboard').children[0].children[0][0], 'up from first results row also reaches the top keyboard row');
searchResults.children[0].children[0].trigger('hover:enter');
assert.equal(preferences.lc_search_history[0], 'во', 'opening a result saves the query locally');
var speechSession, speechAbortCount = 0;
var savedVoiceAdd = Lampa.Controller.add, savedVoiceToggle = Lampa.Controller.toggle, savedVoiceEnabled = Lampa.Controller.enabled;
var voiceControllers = {}, voiceControllerName;
Lampa.Controller.add = function (name, value) { voiceControllers[name] = value; controls = value; };
Lampa.Controller.toggle = function (name) { voiceControllerName = name; if (voiceControllers[name] && voiceControllers[name].toggle) voiceControllers[name].toggle(); };
Lampa.Controller.enabled = function () { return { name: voiceControllerName }; };
search.start();
context.window.SpeechRecognition = function () { speechSession = this; this.start = function () {}; this.abort = function () { speechAbortCount++; }; };
var voiceKey = searchContent.find('.lc-search-mic');
assert.ok(searchContent.children[0].indexOf('lc-search-mic') >= 0 && searchContent.children[0].indexOf('lc-search-mic') < searchContent.children[0].indexOf('lc-search-input'));
assert.equal(searchContent.find('.lc-search-keyboard').children[3].children.length, 7);
searchContent.find('.lc-search-keyboard').children[0].children[0].trigger('hover:focus');
controls.up();
assert.strictEqual(lastNavigationFocus, voiceKey[0]);
voiceKey.trigger('hover:focus');
controls.down();
assert.strictEqual(lastNavigationFocus, searchContent.find('.lc-search-keyboard').children[0].children[0][0]);
voiceKey.trigger('hover:enter');
assert.equal(voiceControllerName, 'lc_voice', 'voice search opens a remote-accessible listening dialog');
var voicePanel = searchContent.children.filter(function (entry) { return entry.markup && entry.markup.indexOf('class="lc-voice"') >= 0; }).pop();
var callsBeforeInterim = searchCalls.length, interim = [{ transcript: 'Интер' }];
interim.isFinal = false;
speechSession.onresult({ results: [interim] });
assert.equal(voicePanel.find('.lc-voice__title').text(), 'Интер', 'interim speech appears in the listening dialog');
assert.equal(searchCalls.length, callsBeforeInterim, 'interim speech does not issue a search');
speechSession.onresult({ results: [[{ transcript: 'Интерстеллар' }]] });
assert.equal(searchCalls[searchCalls.length - 1].params.query, encodeURIComponent('Интерстеллар'), 'recognized speech searches for the transcript');
assert.equal(voiceControllerName, 'content', 'completed speech restores the search controller');
speechSession.onend();
voiceKey.trigger('hover:enter');
var failedVoice = speechSession;
voicePanel = searchContent.children.filter(function (entry) { return entry.markup && entry.markup.indexOf('class="lc-voice"') >= 0; }).pop();
failedVoice.onerror({ error: 'not-allowed' });
assert.ok(voicePanel.find('.lc-voice__hint').text().indexOf('Разрешите доступ') >= 0, 'microphone permission errors explain what to do');
assert.equal(voicePanel.find('.lc-voice__retry').classes['lc-hidden'], false, 'failed voice search offers a retry');
voicePanel.find('.lc-voice__retry').trigger('hover:enter');
assert.notStrictEqual(speechSession, failedVoice, 'retry creates a fresh recognition session');
var cancelledVoice = speechSession, callsBeforeCancel = searchCalls.length;
voiceControllers.lc_voice.back();
cancelledVoice.onresult({ results: [[{ transcript: 'Старый запрос' }]] });
assert.equal(searchCalls.length, callsBeforeCancel, 'cancelled speech cannot change the search later');
assert.ok(speechAbortCount >= 3, 'completed, failed and cancelled browser sessions are stopped');

var previousVoiceCallback = function () {}, nativeVoiceStarts = 0;
context.window.voiceResult = previousVoiceCallback;
context.window.AndroidJS = { appVersion: function () { return 'android-25'; }, voiceStart: function () {} };
var savedVoicePlatform = Lampa.Platform, savedVoiceAndroid = Lampa.Android;
Lampa.Platform = { is: function (name) { return name === 'android'; } };
Lampa.Android = { voiceStart: function () { nativeVoiceStarts++; } };
function currentVoicePanel() {
    return searchContent.children.filter(function (entry) { return entry.markup && entry.markup.indexOf('class="lc-voice"') >= 0; }).pop();
}
function chooseAndroidMic() {
    voiceKey.trigger('hover:enter');
    currentVoicePanel().find('.lc-voice__system').trigger('hover:enter');
    assert.ok(currentVoicePanel().hasClass('lc-hidden'), 'native UI never overlaps the plugin dialog');
}
voiceKey.trigger('hover:enter');
assert.equal(nativeVoiceStarts, 0, 'direct recognition takes priority over Android dialog');
speechSession.onresult({ results: [[{ transcript: 'Контакт' }]] });
assert.equal(searchInput.val(), 'Контакт');
voiceKey.trigger('hover:enter');
speechSession.onerror({error:'network'});
assert.equal(nativeVoiceStarts, 0, 'recognition errors do not launch Android automatically');
voiceControllers.lc_voice.back();
var savedSpeech = context.window.SpeechRecognition;
delete context.window.SpeechRecognition;
voiceKey.trigger('hover:enter');
assert.equal(nativeVoiceStarts, 0, 'native-only devices require explicit selection');
currentVoicePanel().find('.lc-voice__system').trigger('hover:enter');
assert.equal(nativeVoiceStarts, 1);
var nativeCallback = context.window.voiceResult;
nativeCallback('Дюна');
assert.equal(searchCalls[searchCalls.length - 1].params.query, encodeURIComponent('Дюна'), 'native voice result automatically searches');
assert.strictEqual(context.window.voiceResult, previousVoiceCallback, 'native callback ownership is restored after recognition');
chooseAndroidMic();
nativeCallback = context.window.voiceResult;
search.pause();
assert.strictEqual(context.window.voiceResult, previousVoiceCallback, 'leaving the page releases the native voice callback');
var callsBeforeLateVoice = searchCalls.length;
nativeCallback('Не показывать');
assert.equal(searchCalls.length, callsBeforeLateVoice, 'late native results are ignored after leaving search');
search.start();
var originalVoiceTimer = context.setTimeout, voiceTimeout;
context.setTimeout = function (fn, delay) { if (delay === 30000) { voiceTimeout = fn; return 42; } return originalVoiceTimer(fn, delay); };
chooseAndroidMic();
var expiredNativeCallback = context.window.voiceResult;
voiceTimeout();
voicePanel = searchContent.children.filter(function (entry) { return entry.markup && entry.markup.indexOf('class="lc-voice"') >= 0; }).pop();
assert.ok(voicePanel.find('.lc-voice__hint').text().indexOf('Не удалось получить ответ') >= 0, 'native voice timeout offers a retry');
voicePanel.find('.lc-voice__system').trigger('hover:enter');
var callsBeforeExpired = searchCalls.length;
expiredNativeCallback('Устаревший ответ');
assert.equal(searchCalls.length, callsBeforeExpired, 'a previous native callback cannot complete the retry');
voiceControllers.lc_voice.back();
context.setTimeout = originalVoiceTimer;
context.window.AndroidJS.appVersion = function () { return 'android-24'; };
context.window.SpeechRecognition = savedSpeech;
var nativeStartsBeforeOldVersion = nativeVoiceStarts;
voiceKey.trigger('hover:enter');
assert.equal(nativeVoiceStarts, nativeStartsBeforeOldVersion, 'old Android versions fall back to browser speech');
assert.equal(voiceControllerName, 'lc_voice');
voiceControllers.lc_voice.back();
var directVoiceCalls = 0;
context.window.AndroidJS = { voiceStart: function () { directVoiceCalls++; } };
Lampa.Android = undefined;
delete context.window.SpeechRecognition;
chooseAndroidMic();
assert.equal(directVoiceCalls, 1, 'Android bridge works without platform metadata or wrapper');
context.window.voiceResult('Солярис');
assert.equal(searchInput.val(), 'Солярис');

context.window.AndroidJS.voiceStart = function () { throw new Error('unavailable'); };
voiceKey.trigger('hover:enter');
currentVoicePanel().find('.lc-voice__system').trigger('hover:enter');
assert.ok(!currentVoicePanel().hasClass('lc-hidden'), 'failed Android launch restores the dialog');
assert.strictEqual(context.window.voiceResult, previousVoiceCallback);
voiceControllers.lc_voice.back();
Lampa.Platform = savedVoicePlatform; Lampa.Android = savedVoiceAndroid;
delete context.window.AndroidJS; delete context.window.voiceResult;
delete context.window.SpeechRecognition;
searchInput.removeAttr = function () { this.removedReadonly = true; return this; };
searchInput[0].focus = function () { this.wasFocused = true; };
var browserStarts = 0;
context.window.webkitSpeechRecognition = function () { speechSession = this; this.start = function () { browserStarts++; }; };
var releaseMic, pressTimer = context.setTimeout;
context.setTimeout = function (fn, delay) {
    if (delay === 180) { releaseMic = fn; return 43; }
    return pressTimer(fn, delay);
};
voiceKey.trigger('click');
voiceKey.trigger('hover:enter');
context.setTimeout = pressTimer;
assert.ok(voiceKey.hasClass('lc-key-pressed'), 'microphone uses the keyboard press highlight');
releaseMic();
assert.ok(!voiceKey.hasClass('lc-key-pressed'), 'press highlight clears after 180ms');
assert.equal(browserStarts, 1, 'mouse and Lampa activation share one recognition session');
speechSession.onerror({ error: 'network' });
voicePanel = searchContent.children.filter(function (entry) { return entry.markup && entry.markup.indexOf('class="lc-voice"') >= 0; }).pop();
voiceControllers.lc_voice.right();
assert.strictEqual(lastNavigationFocus, voicePanel.find('.lc-voice__system')[0]);
voicePanel.find('.lc-voice__system').trigger('hover:enter');
assert.ok(searchInput[0].wasFocused && voiceControllerName === 'content', 'failed browser session can open system dictation');
searchInput[0].wasFocused = false;
delete context.window.webkitSpeechRecognition;
voiceKey.trigger('hover:enter');
assert.ok(!searchInput[0].wasFocused, 'system keyboard does not open automatically');
currentVoicePanel().find('.lc-voice__system').trigger('hover:enter');
assert.ok(searchInput.removedReadonly && searchInput[0].wasFocused, 'explicit system input opens keyboard');
searchInput.val('Дюна'); searchInput.trigger('input');
assert.equal(searchCalls[searchCalls.length - 1].params.query, encodeURIComponent('Дюна'), 'system keyboard input updates search');
searchInput.trigger('blur');
assert.equal(searchInput.attr('readonly'), 'readonly', 'search input returns to display-only after system input');
search.destroy();
Lampa.Controller.add = savedVoiceAdd; Lampa.Controller.toggle = savedVoiceToggle; Lampa.Controller.enabled = savedVoiceEnabled;
var clearDialog;
Lampa.Select = { show: function (options) { clearDialog = options; } };
var historySearch = new components.lampa_cinema_home({ cinema_page: 'search' });
active = historySearch.activity = { loader: function () {}, toggle: function () {} };
historySearch.create(); historySearch.start();
var historyPanel = historySearch.render().children[0].find('.lc-content').find('.lc-search-history');
var historyRow = historyPanel.children.filter(function (child) { return child.markup && child.markup.indexOf('lc-search-history__row') >= 0; })[0];
var historyItem = historyRow.children[0], historyClear = historyRow.children[historyRow.children.length - 1];
historyItem.trigger('hover:focus'); controls.down();
assert.strictEqual(lastNavigationFocus, historyClear[0], 'down reaches clear search history');
historyItem.trigger('hover:focus'); controls.right();
assert.strictEqual(lastNavigationFocus, historyClear[0], 'right also reaches clear search history');
historyClear.trigger('hover:focus');
assert.strictEqual(lastScrollUpdate.element, historyClear, 'focused history controls scroll into view');
historyClear.trigger('hover:enter');
assert.equal(clearDialog.title, 'Очистить историю поиска?');
clearDialog.onSelect({ value: true });
assert.equal(preferences.lc_search_history.length, 0, 'clear search history still clears saved queries');
historySearch.destroy();
preferences.lc_layout = { rows_order: ['__continue', 'movie/popular'], rows_hidden: [], category_columns: 4 };
var lastSelect;
Lampa.Select = { show: function (options) { lastSelect = options; } };
var editorScreen = new components.lampa_cinema_home({ cinema_page: 'categories' });
active = editorScreen.activity = { loader: function () {}, toggle: function () {} };
editorScreen.create(); editorScreen.start();
var settingsNav = editorScreen.render().children[0].find('.lc-nav__item').items[6];
function dashboard() {
    settingsNav.trigger('hover:enter');
    assert.equal(toggles[toggles.length - 1], 'lc_dashboard');
    controls.toggle();
    return body.children[body.children.length - 1];
}
function legacyMenu() {
    var panel = dashboard();
    panel.find('.lc-dash-menu').children[0].trigger('hover:focus');
    panel.find('.lc-dash-list').children[4].trigger('hover:enter');
}
var dash = dashboard(), dashTabs = dash.find('.lc-dash-menu'), optionsList = dash.find('.lc-dash-list');
assert.strictEqual(lastCollectionFocus, dashTabs.children[0]);
var keyboardButton = optionsList.children[5];
keyboardButton.trigger('hover:focus');
keyboardButton.trigger('hover:enter');
assert.equal(preferences.keyboard_type,'integrate');
keyboardButton.trigger('hover:enter');
assert.equal(preferences.keyboard_type,'lampa');
var dashboardSet = Lampa.Controller.collectionSet, dashboardScans = 0, originalButtons = optionsList.children.slice();
Lampa.Controller.collectionSet = function () {dashboardScans++;};
for (var tabIndex=1;tabIndex<dashTabs.children.length;tabIndex++) dashTabs.children[tabIndex].trigger('hover:focus');
for (tabIndex=dashTabs.children.length-2;tabIndex>=0;tabIndex--) dashTabs.children[tabIndex].trigger('hover:focus');
assert.equal(dashboardScans,0,'switching tabs reuses the dashboard controller');
assert.equal(optionsList.children.length,originalButtons.length);
originalButtons.forEach(function (item,index) {assert.strictEqual(optionsList.children[index],item);});
Lampa.Controller.collectionSet=dashboardSet;
dashTabs.children[4].trigger('hover:focus');
optionsList.children[2].trigger('hover:enter');
assert.equal(preferences.lc_warm,false);
assert.equal(preferences.lc_glass_blur,false);
assert.equal(preferences.lc_cache,true);
optionsList.children[3].trigger('hover:enter');
assert.equal(preferences.lc_warm,true);
dashTabs.children[1].trigger('hover:focus');
optionsList.children[3].trigger('hover:enter');
assert.equal(preferences.lc_guide,true);
optionsList.children[4].trigger('hover:enter');
assert.equal(preferences.lc_adaptive_light,true);
dashTabs.children[0].trigger('hover:focus');
controls.right();
assert.strictEqual(lastNavigationFocus, optionsList.children[0][0]);
dashTabs.children[3].trigger('hover:focus');
optionsList.children[0].trigger('hover:focus');
optionsList.children[0].trigger('hover:enter');
assert.equal(preferences.lc_finished_percent, 95);
assert.equal(optionsList.children[0].find('.lc-dash-value').value, '95%');
controls.back();
assert.strictEqual(lastNavigationFocus, dashTabs.children[3][0]);
dashTabs.children[0].trigger('hover:focus');
controls.back();
assert.equal(toggles[toggles.length - 1], 'content');
legacyMenu();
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
legacyMenu();
assert.ok(lastSelect.items.some(function (item) { return item.action === 'recommendations'; }), 'recommendations are available in the Cinema menu');
lastSelect.onSelect({ action: 'recommendations' });
assert.equal(pushed[pushed.length - 1].cinema_page, 'recommendations', 'menu opens recommendations');
legacyMenu();
lastSelect.onSelect({ action: 'layout' });
lastSelect.onSelect({ action: 'rows' });
var editor = body.children.filter(function (child) { return child.markup && child.markup.indexOf('lc-editor-layer') >= 0; }).pop();
var editorRows = editor.find('.lc-editor-scroll').children[0];
controls.toggle();
assert.strictEqual(lastCollectionFocus, editorRows.children[0].children[1], 'editor starts on an enabled move control');
assert.equal(editorRows.children[0].children[0].attr('aria-disabled'), 'true');
editorRows.children[0].children[1].trigger('hover:focus');
controls.right();
assert.strictEqual(lastNavigationFocus, editorRows.children[0].children[2][0], 'editor reaches visibility from first enabled arrow');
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
preferences.lc_hero_trailers = false;
preferences.lc_glass_motion = false;
preferences.lc_search_history = ['keep'];
lastSelect.onSelect({action:'reset'});
lastSelect.onSelect({value:true});
assert.equal(preferences.lc_finished_percent, 90);
assert.equal(preferences.lc_hero_trailers, true);
assert.equal(preferences.lc_glass_motion, true);
assert.deepEqual(preferences.lc_search_history, ['keep']);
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
recHtml.find('.lc-hero-save').trigger('hover:focus');
controls.right();
assert.equal(recHtml.find('.lc-title').value, 'Найденный сериал', 'carousel includes recommendations from viewing history');
recCalls.filter(function (call) { return !/\/recommendations$|\/images$/.test(call.url); }).forEach(function (call) { call.success({ results: [{ id: 99, title: 'Популярное', poster_path: '/99.jpg', backdrop_path: '/99-wide.jpg' }] }); });
assert.notEqual(recHtml.find('.lc-title').value, 'Популярное', 'late popular results do not replace personalized banners');
recScreen.destroy();
recCalls = [];
var partial = new components.lampa_cinema_home(), partialTimers = [];
active = partial.activity = {loader:function () {}, toggle:function () {}};
context.setTimeout = function (fn, delay) { if (delay === 12000) partialTimers.push(fn); else return originalTimeout(fn, delay); };
partial.create();
context.setTimeout = originalTimeout;
recCalls.slice().forEach(function (call) {
    if (call.url === 'movie/11/recommendations') call.success({results:[{id:91,title:'Surviving pick',poster_path:'/p',backdrop_path:'/b'}]});
    else if (!/recommendations$/.test(call.url)) call.success({results:[]});
});
partialTimers.forEach(function (fn) { fn(); });
var partialRows = partial.render().children[0].find('.lc-content').children;
assert.ok(partialRows.some(function (el) {return el.markup && el.markup.indexOf('Рекомендуем вам') >= 0 &&
    el.find('.lc-strip').children[0].markup.indexOf('Surviving pick') >= 0;}), 'keep successful recommendations after another request times out');
partial.destroy();


recCalls = []; favoriteReads = [];
var genericRec = new components.lampa_cinema_home({ cinema_page: 'recommendations' });
active = genericRec.activity = { loader: function () {}, toggle: function () {} };
genericRec.create();
assert.deepEqual(recCalls.map(function (call) { return call.url; }), ['movie/popular', 'tv/popular']);
recCalls[0].success({ results: [{ id: 51, title: 'Популярный фильм', poster_path: '/51.jpg' }] });
recCalls[1].success({ results: [{ id: 52, name: 'Популярный сериал', poster_path: '/52.jpg' }] });
var genericArea = genericRec.render().children[0].find('.lc-content').children.filter(function (child) { return child.markup && child.markup.indexOf('lc-rec-results') >= 0; })[0];
assert.equal(genericArea.children[0].styles['grid-template-columns'], 'repeat(5,minmax(0,1fr))', 'recommendation cards match the catalogue');
assert.ok(genericRec.render().children[0].find('.lc-nav__item').items[6].hasClass('is-current'), 'recommendations highlight the settings tab');
genericArea.children[0].children[1].trigger('hover:enter');
assert.equal(preferences.lc_recommend_feedback.likes[0].id, 51, 'OK adds a title to taste preferences');
genericRec.destroy();
var fullBody = new Fake(), fullButtons = fullBody.find('.full-start-new__buttons');
fullButtons.find('.lc-taste-button').length = 0;
fullBody.find('.full-start-new__poster').find('.lc-taste-badge').length = 0;
var fullStart = {};
stack = [{ component: 'lampa_cinema_home' }];
var cast = [{ id: 8, name: 'Actor' }], detailsBody = new Fake(), detailRight = detailsBody.find('.full-start-new__right');
detailRight.find('.lc-detail-kind').length = 0;
var detailRows = ['start', 'description', ['persons', { results: cast }]], targetToggles = 0;
var detailNavigation, detailStartHooks;
var nativeDescription = new Fake(), nativeCastRow = new Fake(), nativeStart = new Fake(), detailScrollUpdates = 0;
nativeStart[0].getBoundingClientRect = function () { return { top: 0, bottom: 300 }; };
nativeCastRow[0].getBoundingClientRect = function () { return { top: 300, bottom: 600 }; };
context.window.innerHeight = 800;
var detailLink = { rows: detailRows, items: [{ render: function () { return nativeStart; }, toggle: function () { detailLink.scroll.update(); }, use: function (hooks) { detailStartHooks = hooks; } }, { render: function () { return nativeDescription; } }], active: 0, scroll: { append: function () {}, update: function () { detailScrollUpdates++; } }, use: function (hooks) { detailNavigation = hooks; }, emit: function () { this.items.push({ render: function () { return nativeCastRow; }, toggle: function () { targetToggles++; detailLink.scroll.update(); } }); } };
var trailerOpened = 0;
detailsBody.find('.view--trailer').on('hover:enter', function () { trailerOpened++; });
var reactionNode = new Fake(); reactionNode.attr('class', 'reaction reaction--fire');
var retryReaction = new Fake(); retryReaction.attr('class', 'reaction reaction--nice');
detailsBody.find('.full-start-new__reactions .reaction').items = [reactionNode, retryReaction];
var reactionCalls = [];
Lampa.Api.sources.cub = { reactionsAdd: function (params, success, failure) { reactionCalls.push({ params: params, success: success, failure: failure }); } };
var removedReactionButton = false;
detailsBody.find('.full-start-new__buttons .button--reaction').remove = function () { removedReactionButton = true; return this; };
context.document.createDocumentFragment = function () { return {}; };
listeners.full({ type: 'complite', object: { cinema_origin: true, source: 'tmdb', method: 'movie' }, body: detailsBody, link: detailLink, data: { movie: { id: 53, title: 'Film', vote_average: 8.7, vote_count: 100 }, persons: { cast: cast }, videos: { results: [{ key: 'example' }] }, reactions: { result: [{ type: 'fire', counter: 11 }, { type: 'nice', counter: 3 }] } } });
var detailElements = detailsBody.find('.full-start-new').children;
var detailNav = detailElements.filter(function (element) { return element.markup.indexOf('class="lc-detail-nav"') >= 0; })[0];
var detailBack = detailsBody.find('.full-start-new').find('.full-start-new__left').children.filter(function (element) { return element.markup.indexOf('class="lc-detail-back selector"') >= 0; })[0];
assert.ok(detailsBody.find('.full-start-new').find('.full-start-new__left').hasClass('lc-with-back'), 'poster column reserves room for the back button');
assert.ok(detailBack, 'detail back button is anchored to the poster column');
var detailPlay = detailsBody.find('.full-start-new__buttons .button--play');
assert.strictEqual(detailLink.items[0].last, detailPlay[0], 'the play button is initially selected when the film opens');
var nativeUpCount = 0, nativeDownCount = 0;
var detailController = { up: function () { nativeUpCount++; }, down: function () { nativeDownCount++; } };
detailStartHooks.onController(detailController);
context.Navigator.canmove = function () { return true; };
detailController.up();
assert.equal(nativeUpCount, 1, 'up from play keeps normal navigation towards reactions');
reactionNode.trigger('hover:focus');
detailController.up();
assert.strictEqual(lastNavigationFocus, detailBack[0], 'up from reactions reaches the back button');
detailBack.trigger('hover:focus');
detailController.down();
assert.strictEqual(lastNavigationFocus, reactionNode, 'down from back returns to the previous reaction');
detailLink.items[0].last = detailPlay[0];
context.Navigator.canmove = function () { return false; };
detailController.up();
assert.strictEqual(lastNavigationFocus, detailBack[0], 'up also reaches back when there is no reaction row');
detailLink.items[0].last = detailPlay[0];
detailController.down();
assert.equal(nativeDownCount, 1, 'down elsewhere retains native navigation');
delete context.Navigator.canmove;
var backwards = 0, oldBackward = Lampa.Activity.backward;
Lampa.Activity.backward = function () { backwards++; };
detailBack.trigger('hover:focus');
assert.strictEqual(detailLink.items[0].last, detailBack[0], 'back button can retain remote focus');
detailBack.trigger('hover:enter');
assert.equal(backwards, 1, 'remote OK and Lampa pointer activation use native history');
assert.equal(detailBack.events.click, undefined, 'Lampa pointer activation does not trigger a second backward action');
Lampa.Activity.backward = oldBackward;
assert.ok(detailNav && detailNav.children.some(function (tab) { return tab.markup.indexOf('Описание') >= 0; }), 'detail navigation includes available description');
assert.ok(detailNav.children[0].markup.indexOf('is-current') >= 0, 'description is the initially active detail section');
var castTab = detailNav.children.filter(function (tab) { return tab.markup.indexOf('Актёры') >= 0; })[0];
assert.ok(castTab && !detailNav.children.some(function (tab) { return tab.markup.indexOf('Сезоны') >= 0; }), 'detail navigation hides unavailable sections');
assert.ok(removedReactionButton, 'separate reaction button is removed');
assert.equal(detailsBody.find('.full-start-new__buttons .button--play').afterItem, undefined, 'no trailer action is added to the button row');
var trailerTab = detailNav.children.filter(function (tab) { return tab.markup.indexOf('Трейлеры') >= 0; })[0];
trailerTab.trigger('hover:focus'); trailerTab.trigger('hover:enter');
assert.equal(trailerOpened, 0, 'selecting the trailer tab keeps the user on the current screen');
var trailerAction = detailElements.filter(function (element) { return element.markup.indexOf('class="lc-detail-trailers ') >= 0; })[0].find('.lc-detail-trailers__open');
detailNavigation.onlyDown();
assert.strictEqual(lastNavigationFocus, trailerAction[0], 'down reaches the trailer action with a remote');
trailerAction.trigger('hover:enter');
assert.equal(trailerOpened, 1, 'the trailer panel opens the native trailer list');
reactionNode.trigger('hover:focus');
assert.strictEqual(detailLink.items[0].last, reactionNode, 'remote focus returns to the reaction');
reactionNode.trigger('hover:enter'); reactionNode.trigger('click');
assert.equal(reactionCalls.length, 1, 'pending reaction cannot be sent twice');
assert.equal(reactionCalls[0].params.id, 53);
assert.equal(reactionCalls[0].params.type, 'fire');
assert.equal(reactionNode.attr('aria-pressed'), 'false', 'reaction is confirmed only after the server responds');
reactionCalls[0].success();
assert.equal(reactionNode.attr('aria-pressed'), 'true');
assert.equal(reactionNode.find('.reaction__count').text(), '12');
assert.ok(preferences.mine_reactions.movie_53.indexOf('fire') >= 0, 'reaction is saved in native Lampa storage');
reactionNode.trigger('hover:enter');
assert.equal(reactionCalls.length, 1, 'hiding a reaction does not send a second vote');
assert.equal(reactionNode.attr('aria-pressed'), 'false', 'reaction can be hidden on the device');
assert.equal(reactionNode.find('.reaction__count').text(), '12', 'locally hidden reaction does not falsify the public count');
assert.ok(preferences.mine_reactions.movie_53.indexOf('fire') >= 0, 'local hiding preserves the server vote');
reactionNode.trigger('hover:enter');
assert.equal(reactionNode.attr('aria-pressed'), 'true', 'locally hidden reaction can be restored');
assert.equal(reactionCalls.length, 1, 'restoring local state does not send another vote');
retryReaction.trigger('hover:enter');
reactionCalls[1].failure();
assert.equal(retryReaction.attr('aria-pressed'), 'false', 'failed reaction is not marked as sent');
assert.equal(preferences.mine_reactions.movie_53.indexOf('nice'), -1, 'failed reaction is not saved');
retryReaction.trigger('hover:enter');
assert.equal(reactionCalls.length, 3, 'failed reaction can be retried');
reactionCalls[2].success();
var removeCalls = [];
Lampa.Api.sources.cub.reactionsRemove = function (params, success, failure) { removeCalls.push({ params: params, success: success, failure: failure }); };
retryReaction.trigger('hover:enter');
assert.equal(removeCalls.length, 1, 'server removal is used when provided by Lampa');
assert.equal(retryReaction.attr('aria-pressed'), 'true', 'server removal waits for confirmation');
removeCalls[0].success();
assert.equal(retryReaction.attr('aria-pressed'), 'false', 'confirmed server removal clears the selection');
assert.equal(retryReaction.find('.reaction__count').text(), '3', 'confirmed server removal updates the count');
castTab.trigger('hover:focus'); castTab.trigger('hover:enter');
assert.equal(targetToggles, 0, 'selecting a tab does not scroll to the native row');
assert.equal(detailLink._lcDetailRows[0], 2, 'detail navigation displays the selected native row');
assert.equal(nativeDescription.classes['lc-detail-tab-hidden'], true, 'switching tabs hides the old content');
assert.equal(nativeCastRow.classes['lc-detail-tab-hidden'], false, 'switching tabs displays the selected content');
detailNavigation.onlyDown();
assert.equal(targetToggles, 1, 'pressing down enters the selected native row');
assert.equal(detailLink.active, 2, 'remote navigation selects the correct native row');
assert.equal(detailScrollUpdates, 0, 'visible section does not cause a scroll on entering');
detailNavigation.onlyUp();
assert.equal(detailLink.active, 0, 'up returns from selected section to the bar');
assert.equal(detailScrollUpdates, 0, 'visible hero does not cause a scroll on return');
nativeCastRow[0].getBoundingClientRect = function () { return { top: 900, bottom: 1200 }; };
detailNavigation.onlyDown();
assert.equal(detailScrollUpdates, 1, 'offscreen content can still be scrolled into view');
detailNavigation.onlyUp();
detailNav.children[0].trigger('hover:focus'); detailNav.children[0].trigger('hover:enter');
assert.equal(nativeDescription.classes['lc-detail-tab-hidden'], false, 'description returns to the same content area');
assert.equal(nativeCastRow.classes['lc-detail-tab-hidden'], true, 'other sections are hidden after returning to description');
assert.ok(detailsBody.find('.full-start-new__rate-line').children[0].indexOf('lc-rating--gold') >= 0, 'detail rating uses the existing color scale');
var nativeCardRoot = new Fake(), futureCardRoot = new Fake(), cardHooks;
var nativeCard = { data: { id: 64, title: 'Similar film', vote_average: 7.8, vote_count: 40 }, render: function () { return nativeCardRoot; } };
var nativeLine = { items: [nativeCard], use: function (hooks) { cardHooks = hooks; } };
listeners.full({ type: 'build', name: 'cards', object: { cinema_origin: true }, item: nativeLine });
assert.ok(nativeCardRoot.find('.card__view').children[0].indexOf('lc-rating--good') >= 0, 'native similar cards gain Cinema rating and labels');
cardHooks.onPush({ data: { id: 65, name: 'Similar series', vote_average: 8.6, vote_count: 40 }, render: function () { return futureCardRoot; } });
assert.ok(futureCardRoot.find('.card__view').children[0].indexOf('Сериал') >= 0, 'lazily created native cards receive the same decoration');
var descriptionRoot = new Fake();
listeners.full({ type: 'build', name: 'description', object: { cinema_origin: true }, item: { render: function () { return descriptionRoot; } }, data: { movie: { name: 'Series', first_air_date: '2024-01-01' } } });
assert.equal(descriptionRoot.find('.items-line__title').value, 'О сериале', 'series description has the correct heading');
var previewRoot = new Fake(), previewCast = [{ name: 'Actor', profile_path: '/actor.jpg', character: 'Role' }];
listeners.full({ type: 'build', name: 'description', object: { cinema_origin: true }, link: { rows: [['persons', { results: previewCast }]] }, item: { render: function () { return previewRoot; } }, data: { movie: { title: 'Movie', runtime: 125, genres: [{ name: 'Драма' }] }, persons: { cast: previewCast } } });
assert.equal(previewRoot.find('.items-line__title').value, 'О фильме');
assert.ok(previewRoot.find('.full-descr__details').children[0].indexOf('2 ч 5 мин') >= 0, 'description shows available runtime');
var preview = previewRoot.find('.full-descr').children[0];
assert.ok(preview.find('.lc-detail-cast__list').children[0].indexOf('Actor') >= 0, 'description shows cast from the native row');
delete context.document.createDocumentFragment;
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
assert.ok(likedPoster.events['hover:long'], 'long press offers the card menu');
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
// Rendering a page should read likes once, while a later page sees external edits.
var performanceApi = Lampa.Api.sources.tmdb.get, performanceFavorite = Lampa.Favorite;
var performanceLikes = [{ id: 1000, title: 'Отмеченный фильм' }, { id: 1002, name: 'Сериал с тем же номером', media_type: 'tv' }], performanceReads = 0;
for (var perf = 0; perf < 1000; perf++) performanceLikes.push({ id: 3000 + perf, title: 'Другой фильм' });
Lampa.Favorite = { get: function (options) { if (options.type === 'like') { performanceReads++; return performanceLikes.slice(); } return []; } };
Lampa.Api.sources.tmdb.get = function (url, params, success) {
    var cards = [];
    for (var i = 0; i < 20; i++) cards.push({ id: 1000 + i, title: 'Фильм ' + i });
    success({ total_pages: 2, results: cards });
};
preferences.lc_likes_migrated = true;
var performanceBrowse = new components.lampa_cinema_home({ cinema_page: 'movie' });
active = performanceBrowse.activity = { loader: function () {}, toggle: function () {} };
performanceBrowse.create();
var performanceContent = performanceBrowse.render().children[0].find('.lc-content');
var performanceGrids = performanceContent.children.filter(function (child) { return child.markup && child.markup.indexOf('class="lc-grid"') >= 0; });
assert.equal(performanceReads, 1, 'one likes lookup renders a full catalogue page');
assert.ok(performanceGrids[0].children[0].markup.indexOf('is-selected') >= 0, 'the first liked item remains marked');
assert.ok(performanceGrids[0].children[1].markup.indexOf('is-selected') < 0, 'unmarked items remain unmarked');
assert.ok(performanceGrids[0].children[2].markup.indexOf('is-selected') < 0, 'a liked series does not mark a film with the same id');
performanceLikes.push({ id: 1001, title: 'Новая отметка' });
var performanceMore = performanceContent.children.filter(function (child) { return child.markup && child.markup.indexOf('lc-grid-more') >= 0; })[0];
performanceMore.find('.lc-retry').trigger('hover:enter');
performanceGrids = performanceContent.children.filter(function (child) { return child.markup && child.markup.indexOf('class="lc-grid"') >= 0; });
assert.equal(performanceReads, 2, 'next page reads a fresh likes snapshot');
assert.ok(performanceGrids[1].children[1].markup.indexOf('is-selected') >= 0, 'external likes changes are visible on the next page');
performanceBrowse.destroy();
Lampa.Api.sources.tmdb.get = performanceApi;
Lampa.Favorite = performanceFavorite;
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

// Reproduce Lampa's cold-start replacement: destroy() leaves is_started set,
// and a response from the former page may call its slide's toggle() later.
(function () {
    var pending = [], coldListeners = {}, coldComponents = {}, registry = {}, enabled, visibleFocus, opened = [];
    var oldPage = { component: 'main' };
    var oldSlide = oldPage.activity = {
        is_started: true,
        pause: function () { this.is_started = false; },
        toggle: function () {
            if (!this.is_started) return;
            coldController.add('content', { down: function () {}, enter: function () { opened.push('hidden film'); } });
            coldController.toggle('content');
        }
    };
    var coldActive = oldPage, cinema;
    var coldController = {
        listener: { follow: function () {} },
        add: function (name, value) { registry[name] = value; },
        toggle: function (name) { enabled = registry[name]; if (enabled && enabled.toggle) enabled.toggle(); },
        enabled: function () { return { name: 'content', controller: enabled }; },
        collectionSet: function () {},
        collectionFocus: function (item) { visibleFocus = item && (item[0] || item); }
    };
    var coldLampa = Object.assign({}, Lampa, {
        Listener: { follow: function (name, fn) { coldListeners[name] = fn; } },
        Component: { add: function (name, ctor) { coldComponents[name] = ctor; } },
        Controller: coldController,
        Manifest: {},
        Api: { img: Lampa.Api.img, sources: { tmdb: { get: originalGet } } },
        Storage: { get: function (key, fallback) { return fallback; }, set: function () {} },
        Activity: {
            active: function () { return coldActive; },
            all: function () { return [coldActive]; },
            push: function (item) { opened.push(item); },
            replace: function (item) {
                cinema = new coldComponents[item.component](item);
                var slide = { component: cinema, loader: function () {}, toggle: function () {} };
                cinema.activity = slide;
                cinema.create();
                coldActive = { component: item.component, activity: slide };
                cinema.start();
                coldListeners.activity({ type: 'start', component: item.component, object: coldActive });
            }
        }
    });
    var coldContext = Object.assign({}, context, {
        Lampa: coldLampa,
        window: { appready: true, Lampa: coldLampa, console: console, lampa_settings: {}, addEventListener: function () {}, removeEventListener: function () {} },
        Navigator: { focus: function (item) { visibleFocus = item; } },
        setTimeout: function (fn, delay) { if (delay === 0) pending.push(fn); return 1; },
        setInterval: function () { return 1; }
    });
    vm.runInNewContext(source, coldContext);
    assert.equal(pending.length, 1, 'cold start schedules the Cinema replacement');
    pending.shift()();
    assert.equal(oldSlide.is_started, false, 'the old Lampa slide is stopped before replacement');
    var cinemaController = enabled;
    oldSlide.toggle();
    assert.strictEqual(enabled, cinemaController, 'a late response from the replaced page cannot capture the remote');
    var coldHtml = cinema.render().children[0];
    var firstRow = coldHtml.find('.lc-content').children[0];
    var firstVisibleCard = firstRow.find('.lc-strip').children[0];
    enabled.down();
    assert.strictEqual(visibleFocus, firstVisibleCard[0], 'down selects the visible Cinema card on cold start');
    firstVisibleCard.trigger('hover:focus');
    firstVisibleCard.trigger('hover:enter');
    assert.ok(opened[0] && opened[0].component === 'full' && opened[0].id === 100, 'OK opens the visible Cinema card, not a hidden film');
    cinema.destroy();
})();

(function () {
    function startup(options) {
        options = options || {};
        var localListeners = {}, localComponents = {}, pending = [], activePage, opened = [], registered = {}, selected, screen;
        var controller = {
            listener: { follow: function () {} },
            add: function (name, value) { registered[name] = value; },
            toggle: function (name) { selected = registered[name]; if (selected && selected.toggle) selected.toggle(); },
            enabled: function () { return { name: 'content', controller: selected }; },
            collectionSet: function () {}, collectionFocus: function () {}
        };
        var lampa = Object.assign({}, Lampa, {
            Listener: { follow: function (name, fn) { localListeners[name] = fn; } },
            Component: { add: function (name, ctor) { localComponents[name] = ctor; } },
            Controller: controller, Manifest: {},
            Api: { img: Lampa.Api.img, sources: { tmdb: { get: originalGet } } },
            Storage: { get: function (key, fallback) { return key === 'lc_auto_start' && options.disabled ? false : fallback; }, set: function () {} },
            Activity: {
                active: function () { return activePage; }, all: function () { return activePage ? [activePage] : []; },
                replace: function () { opened.push('replace'); },
                push: function (page) {
                    opened.push(page.component);
                    if (page.component === 'lampa_cinema_home') {
                        screen = new localComponents[page.component](page);
                        page.activity = { component: screen, loader: function () {}, toggle: function () {} };
                        screen.activity = page.activity;
                        screen.create();
                        activePage = page;
                        screen.start();
                    } else activePage = page;
                    localListeners.activity({ type: 'start', component: page.component, object: page });
                }
            }
        });
        var localWindow = { appready: true, Lampa: lampa, console: console, lampa_settings: { iptv: !!options.iptv }, start_deep_link: options.link, addEventListener: function () {}, removeEventListener: function () {} };
        var localContext = Object.assign({}, context, {
            Lampa: lampa, window: localWindow, Navigator: { focus: function () {} },
            setTimeout: function (fn, delay) { if (delay === 0) pending.push(fn); return 1; },
            setInterval: function () { return 1; }
        });
        vm.runInNewContext(source, localContext);
        return { window: localWindow, lampa: lampa, opened: opened, pending: pending, control: function () { return selected; }, destroy: function () { if (screen) screen.destroy(); } };
    }
    var direct = startup();
    assert.equal(direct.window.start_deep_link.component, 'lampa_cinema_home', 'Cinema supplies the initial page before Lampa loads its home');
    direct.lampa.Activity.push(direct.window.start_deep_link);
    assert.deepEqual(direct.opened, ['lampa_cinema_home'], 'Lampa opens Cinema without creating its native home');
    assert.equal(direct.window.start_deep_link, null, 'the temporary startup route is cleared');
    assert.equal(typeof direct.control().down, 'function', 'remote navigation works on the direct startup screen');
    assert.equal(direct.pending.length, 0, 'direct startup does not schedule a page replacement');
    direct.destroy();

    var disabled = startup({ disabled: true });
    assert.equal(disabled.window.start_deep_link, undefined, 'disabled auto-start leaves the Lampa startup page untouched');
    var iptv = startup({ iptv: true });
    assert.equal(iptv.window.start_deep_link, undefined, 'IPTV startup is not redirected');
    var link = { component: 'full', id: 123 };
    var deep = startup({ link: link });
    assert.strictEqual(deep.window.start_deep_link, link, 'an existing deep link is preserved');
    var late = startup();
    late.window.start_deep_link = link;
    late.lampa.Activity.push(link);
    assert.strictEqual(late.window.start_deep_link, link, 'a deep link arriving during startup is preserved');
    assert.equal(late.pending.length, 0, 'a late deep link is not replaced by Cinema');
})();
console.log('Smoke test passed: featured carousel, catalogue, native cards, LGBT categories, search parameters, failures and lifecycle.');
