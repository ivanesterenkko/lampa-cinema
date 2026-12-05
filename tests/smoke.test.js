'use strict';

var assert = require('node:assert');
var fs = require('node:fs');
var vm = require('node:vm');
var path = require('node:path');

function Fake(markup) {
    this.markup = markup || '';
    this.length = 1;
    this[0] = { offsetParent: {}, offsetLeft: 0, offsetWidth: 100, clientWidth: 500, scrollLeft: 0 };
    this.events = {};
    this.children = [];
    this.elements = {};
}
Fake.prototype.eq = function () { return this; };
Fake.prototype.append = function (x) { this.children.push(x); return this; };
Fake.prototype.empty = function () { this.children = []; return this; };
Fake.prototype.remove = function () { return this; };
Fake.prototype.css = function () { return this; };
Fake.prototype.html = function (x) { this.value = x; return this; };
Fake.prototype.attr = function (x) { return this.attributes && this.attributes[x]; };
Fake.prototype.text = function (x) { if (x !== undefined) this.value = x; return this.value; };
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
        if (name === '.lc-nav__item') this.elements[name].items = ['home', 'movie', 'tv', 'favorite', 'search'].map(function (page) {
            var item = new Fake(); item.attributes = { 'data-page': page }; return item;
        });
    }
    return this.elements[name];
};

var head = new Fake();
var menu = new Fake();
function $(arg) {
    if (arg instanceof Fake) return arg;
    if (arg === 'head') return head;
    if (arg === '.menu .menu__list') return menu;
    return new Fake(typeof arg === 'string' ? arg : '');
}

var requests = [];
var pushed = [];
var components = {};
var active;
var controls;
function Scroll() { this.root = new Fake(); }
Scroll.prototype.render = function () { return this.root; };
Scroll.prototype.append = function (value) { this.root.append(value); };
Scroll.prototype.minus = function () {};
Scroll.prototype.update = function () {};
Scroll.prototype.destroy = function () {};
var Lampa = {
    Listener: { follow: function () {} },
    Component: { add: function (id, constructor) { components[id] = constructor; } },
    Manifest: {},
    Scroll: Scroll,
    Api: {
        img: function (value) { return 'https://images.example/' + value; },
        sources: { tmdb: { get: function (url, params, success) {
            requests.push(url);
            success({ results: [
                { id: 17, title: 'Test film', poster_path: '/poster.jpg', backdrop_path: '/backdrop.jpg', release_date: '2025-01-01' },
                { id: 18, title: 'Second film', poster_path: '/poster2.jpg', backdrop_path: '/backdrop2.jpg', release_date: '2024-01-01' }
            ] });
        } } }
    },
    Activity: { push: function (item) { pushed.push(item); }, active: function () { return { activity: active }; }, backward: function () {} },
    Controller: { add: function (name, object) { controls = object; }, toggle: function () {}, collectionSet: function () {}, collectionFocus: function () {} }
};
var context = {
    Lampa: Lampa, $: $, document: { getElementById: function () { return null; } },
    window: { appready: true, Lampa: Lampa, console: console }, console: console,
    Navigator: { focus: function () {} },
    setTimeout: function (fn, delay) { if (delay < 12000) fn(); return 1; }, clearTimeout: function () {}
};
var source = fs.readFileSync(path.join(__dirname, '..', 'lampa-cinema.js'), 'utf8');
vm.runInNewContext(source, context);
vm.runInNewContext(source, context);
assert.equal(menu.children.length, 1, 'repeated loading does not duplicate the menu');
assert.equal(Lampa.Manifest.plugins.version, '3.0.0');
menu.children[0].trigger('hover:enter');
assert.equal(pushed[0].component, 'lampa_cinema_home');
var screen = new components.lampa_cinema_home();
active = screen.activity = { loader: function () {}, toggle: function () {} };
screen.create();
screen.start();
assert.equal(requests.length, 5, 'five catalogue rows are requested');
assert.equal(requests[0], 'movie/popular');
assert.equal(requests[2], 'tv/popular');
var html = screen.render().children[0];
var content = html.find('.lc-content');
assert.equal(content.children.length, 5, 'all successful catalogue rows appear');
var firstCard = content.children[0].find('.lc-strip').children[0];
firstCard.trigger('hover:enter');
assert.equal(pushed[1].component, 'full');
assert.equal(pushed[1].id, 17);
assert.equal(pushed[1].source, 'tmdb');
var more = content.children[0].find('.lc-strip').children[2];
more.trigger('hover:enter');
assert.equal(pushed[2].component, 'category_full');
assert.equal(pushed[2].url, 'movie/popular');
html.find('.lc-button').trigger('hover:focus');
controls.right();
assert.equal(html.find('.lc-title').value, 'Second film', 'right moves the featured carousel');
controls.left();
assert.equal(html.find('.lc-title').value, 'Test film', 'left returns to the previous featured title');
assert.equal(typeof controls.down, 'function');
assert.equal(typeof controls.back, 'function');
screen.destroy();

var movieHistory = { id: 21, title: 'Unfinished film', original_title: 'Unfinished', poster_path: '/21.jpg', source: 'tmdb' };
var seriesHistory = { id: 22, name: 'Unfinished series', first_air_date: '2024-01-01', source: 'tmdb' };
Lampa.Favorite = {
    continues: function (type) { return type === 'movie' ? [movieHistory] : type === 'tv' ? [seriesHistory] : []; },
    get: function () { return [seriesHistory, movieHistory]; }
};
Lampa.Timeline = { watched: function () { return 42; } };
var personal = new components.lampa_cinema_home();
active = personal.activity = { loader: function () {}, toggle: function () {} };
personal.create();
var historyRow = personal.render().children[0].find('.lc-content').children[0];
var historyCards = historyRow.find('.lc-strip').children;
assert.ok(historyRow.markup.indexOf('Продолжить просмотр') >= 0);
assert.ok(historyCards[0].markup.indexOf('Unfinished series') >= 0, 'history order is preserved across media types');
assert.ok(historyCards[1].markup.indexOf('width:42%') >= 0, 'known film progress appears on the card');
personal.destroy();
delete Lampa.Favorite;
delete Lampa.Timeline;

var callbacks = [];
Lampa.Api.sources.tmdb.get = function (url, params, success, failure) { callbacks.push({ success: success, failure: failure }); };
var offline = new components.lampa_cinema_home();
active = offline.activity = { loader: function () {}, toggle: function () {} };
offline.create();
assert.equal(callbacks.length, 5, 'all catalogue requests start without serial timeouts');
callbacks.forEach(function (request) { request.failure(); });
var offlineContent = offline.render().children[0].find('.lc-content');
assert.ok(offlineContent.children[0].indexOf('Не удалось загрузить каталог') >= 0, 'network errors produce a visible retry state');
offline.destroy();

callbacks = [];
var closed = new components.lampa_cinema_home();
active = closed.activity = { loader: function () {}, toggle: function () { throw new Error('destroyed activity must not reactivate'); } };
closed.create();
closed.destroy();
callbacks.forEach(function (request) { request.success({ results: [{ id: 1, title: 'Late result' }] }); });
assert.equal(closed.render().children[0].find('.lc-content').children.length, 0, 'late network responses cannot update a destroyed screen');
console.log('Smoke test passed: featured carousel, catalogue, film and collection opening, failure and lifecycle.');
