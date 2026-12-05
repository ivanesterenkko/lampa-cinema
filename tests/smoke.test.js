'use strict';

var assert = require('node:assert');
var fs = require('node:fs');
var path = require('node:path');
var vm = require('node:vm');

function FakeCollection(options) {
    options = options || {};
    this.length = options.length === undefined ? 1 : options.length;
    this.markup = options.markup || '';
    this.attributes = options.attributes || {};
    this.events = {};
    this.children = [];
    this.classes = '';
    this.value = '';
    this.tileChildren = options.tileChildren || null;
}

FakeCollection.prototype.eq = function () { return this; };
FakeCollection.prototype.first = function () { return this; };
FakeCollection.prototype.append = function (child) { this.children.push(child); return this; };
FakeCollection.prototype.addClass = function (value) { this.classes += ' ' + value; return this; };
FakeCollection.prototype.removeClass = function () { return this; };
FakeCollection.prototype.remove = function () { this.length = 0; return this; };
FakeCollection.prototype.text = function (value) { if (value !== undefined) this.value = value; return this.value; };
FakeCollection.prototype.attr = function (name) { return this.attributes[name]; };
FakeCollection.prototype.on = function (name, handler) { this.events[name] = handler; return this; };
FakeCollection.prototype.trigger = function (name) { if (this.events[name]) this.events[name].call(this); return this; };
FakeCollection.prototype.each = function (handler) {
    var items = this.tileChildren || [];
    var index;
    for (index = 0; index < items.length; index++) handler.call(items[index], index, items[index]);
    return this;
};
FakeCollection.prototype.find = function (selector) {
    var match;
    var regex;
    var tiles;

    if (selector === '[data-cinema-id]') {
        if (!this.tileChildren) {
            tiles = [];
            regex = /data-cinema-id="([^"]+)"/g;
            while ((match = regex.exec(this.markup))) {
                tiles.push(new FakeCollection({ attributes: { 'data-cinema-id': match[1] } }));
            }
            this.tileChildren = tiles;
        }
        return new FakeCollection({ length: this.tileChildren.length, markup: '', attributes: {}, tileChildren: this.tileChildren });
    }

    if (selector.indexOf('[data-action=') === 0) {
        return new FakeCollection({
            length: this.children.some(function (child) {
                return child.markup && child.markup.indexOf('data-action="lampa_cinema"') !== -1;
            }) ? 1 : 0
        });
    }

    return new FakeCollection({ length: 0 });
};

var head = new FakeCollection();
var menu = new FakeCollection();
var documentMock = { getElementById: function () { return null; } };

function $(input) {
    if (input instanceof FakeCollection) return input;
    if (input === 'head') return head;
    if (input === '.menu .menu__list') return menu;
    if (typeof input === 'string' && input.charAt(0) === '<') return new FakeCollection({ markup: input });
    return new FakeCollection({ length: 0 });
}

var components = {};
var pushes = [];
var controller = null;
var activeActivity = null;

function Scroll() { this.root = new FakeCollection(); this.content = null; }
Scroll.prototype.render = function () { return this.root; };
Scroll.prototype.append = function (content) { this.content = content; this.root.append(content); };
Scroll.prototype.destroy = function () {};

var Lampa = {
    Listener: { follow: function () {} },
    Component: { add: function (name, value) { components[name] = value; } },
    Scroll: Scroll,
    Activity: {
        push: function (activity) { pushes.push(activity); },
        backward: function () {},
        active: function () { return { activity: activeActivity }; }
    },
    Controller: {
        add: function (name, value) { controller = value; },
        toggle: function () {},
        collectionSet: function () {},
        collectionFocus: function () {}
    },
    Manifest: {}
};

var context = {
    window: { appready: true, console: console, Lampa: Lampa },
    document: documentMock,
    console: console,
    Lampa: Lampa,
    $: $,
    setTimeout: function (callback) { callback(); },
    Navigator: { canmove: function () { return false; }, move: function () {} }
};
context.window.Navigator = context.Navigator;

var source = fs.readFileSync(path.join(__dirname, '..', 'lampa-cinema.js'), 'utf8');
vm.runInNewContext(source, context, { filename: 'lampa-cinema.js' });

assert.ok(components.lampa_cinema_home, 'custom component should be registered');
assert.equal(head.children.length, 1, 'namespaced stylesheet should be added once');
assert.equal(menu.children.length, 1, 'menu item should be added once');
assert.equal(Lampa.Manifest.plugins.version, '1.0.0', 'plugin manifest should expose a version');

menu.children[0].trigger('hover:enter');
assert.equal(pushes[0].component, 'lampa_cinema_home', 'menu item should open the cinema home');

var Component = components.lampa_cinema_home;
var instance = new Component();
instance.activity = { loader: function () {}, toggle: function () {} };
activeActivity = instance.activity;
instance.create();
instance.start();

assert.ok(controller, 'remote-control handler should be registered');
assert.equal(typeof controller.left, 'function');
assert.equal(typeof controller.right, 'function');
assert.equal(typeof controller.up, 'function');
assert.equal(typeof controller.down, 'function');
assert.equal(typeof controller.back, 'function');

var tileList = instance.render().children[0].find('[data-cinema-id]');
assert.ok(tileList.length >= 12, 'catalogue should contain all expected tiles');
tileList.tileChildren[0].trigger('hover:enter');
assert.equal(pushes[1].component, 'category_full', 'a tile should open the standard Lampa catalogue');
assert.equal(pushes[1].source, 'tmdb', 'a tile should use the built-in TMDB source');

console.log('Smoke test passed: initialization, menu, catalogue and remote navigation are wired.');
