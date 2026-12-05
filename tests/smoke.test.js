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
Fake.prototype.text = function (x) { if (x !== undefined) this.value = x; return this.value; };
Fake.prototype.on = function (name, fn) { this.events[name] = fn; return this; };
Fake.prototype.trigger = function (name) { if (this.events[name]) this.events[name].call(this[0]); };
Fake.prototype.find = function (name) {
    if (name.indexOf('[data-action=') === 0) {
        var result = new Fake();
        result.length = this.children.length ? 1 : 0;
        return result;
    }
    if (!this.elements[name]) this.elements[name] = new Fake();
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
            success({ results: [{ id: 17, title: 'Test film', poster_path: '/poster.jpg', backdrop_path: '/backdrop.jpg', release_date: '2025-01-01' }] });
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
assert.equal(Lampa.Manifest.plugins.version, '2.0.0');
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
assert.equal(typeof controls.down, 'function');
assert.equal(typeof controls.back, 'function');
screen.destroy();
console.log('Smoke test passed: catalogue requests, duplicate protection and film opening.');
