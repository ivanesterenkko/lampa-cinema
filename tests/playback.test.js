'use strict';

var assert = require('node:assert/strict');
var fs = require('node:fs');
var vm = require('node:vm');
var path = require('node:path');
var events = {}, controllerEvents = {}, mediaEvents = {}, cinema = true, seeks = [], closed = 0;
function emitter(target) {
    return { follow: function (name, fn) { target[name] = fn; } };
}
function Element() {
    this.length = 1;
    this.classes = {};
    this.children = [];
    this.parts = {};
}
Element.prototype.find = function (name) { return this.parts[name] || (this.parts[name] = new Element()); };
Element.prototype.addClass = function (name) { this.classes[name] = true; return this; };
Element.prototype.removeClass = function (names) { names.split(' ').forEach(function (name) { delete this.classes[name]; }, this); return this; };
Element.prototype.toggleClass = function (name, yes) { this.classes[name] = yes; return this; };
Element.prototype.remove = function () { center.children = []; body.children = []; };
Element.prototype.append = function (item) { this.children.push(item); return this; };
Element.prototype.prepend = function (item) { this.children.unshift(item); return this; };
Element.prototype.on = function (name, fn) { this[name] = fn; return this; };
Element.prototype.text = function (value) { this.value = value; return this; };
var root = new Element(), panel = root.find('.player-panel'), center = panel.find('.player-panel__center'), body = panel.find('.player-panel__body');
var controller = { up: function () {}, down: function () {} }, oldUp = controller.up, oldDown = controller.down;
var context = {
    window: { Navigator: { focus: function () {} } },
    inCinemaContext: function () { return cinema; },
    $: function (item) { return item === root ? item : new Element(); },
    Lampa: {
        Controller: { listener: emitter(controllerEvents), enabled: function () { return { controller: controller }; } },
        Player: { render: function () { return root; }, listener: emitter(events), close: function () { closed++; } },
        PlayerVideo: { listener: emitter(mediaEvents), rewind: function (dir) { seeks.push(dir); } }
    }
};
context.Navigator = context.window.Navigator;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../src/05-playback.js'), 'utf8'), context);
[
    ['SKAM France S03E02','С3 · Э2'],['SKAM 3x02','С3 · Э2'],['SKAM S03E01-E10','С3 · Э2'],
    ['SKAM Saison 3','Сезон 3'],['Saison 3 épisode 2','С3 · Э2'],['Сезон: 3 / Серии: 1-10','С3 · Э2'],['3-й сезон','Сезон 3'],['Сезон 3, серии 1-10','С3 · Э2'],
    ['Сезоны 1–4','Включает сезон 3'],['S01-S04','Включает сезон 3'],
    ['SKAM 1920x1080',''],['SKAM S30',''],['SKAM S03E04',''],['SKAM 2019 1080p',''],['S03E20','']
].forEach(function (item) {assert.equal(context.releaseMatch(item[0],3,2),item[1],item[0]);});
var fields = context.cinemaSourceInfo('Фильм WEB-DL 2160p HDR10+ Дубляж 5.1', { tracker: 'Demo', size: '12 ГБ' });
assert.deepEqual(JSON.parse(JSON.stringify(fields)), [['Demo','WEB-DL'],['4K UHD','HDR10+'],['Дубляж','5.1'],['12 ГБ','']]);
fields = context.cinemaSourceInfo('Фильм', {});
assert.equal(fields[1][0], '');
assert.equal(fields[2][0], '');
assert.equal(context.cinemaSourceInfo('720p Дубляж', {audio:'EN',channels:'7.1'})[2][0], 'EN');
assert.equal(context.sourceLanguageLabel([]), 'Язык озвучки');
assert.equal(context.sourceLanguageLabel(['Русский']), 'Язык озвучки · Русский');
assert.equal(context.sourceLanguageLabel(['Русский', 'Английский']), 'Язык озвучки · Русский +1');
function translateLanguage(key) {
    return ({filter_lang_ru:'Русский', filter_lang_en:'Английский'})[key] || key;
}
var languages = context.sourceLanguageItems(['Английский'], translateLanguage);
assert.deepEqual(Array.from(languages, function (item) { return item.value; }), ['', 'Русский', 'Английский']);
assert.deepEqual(Array.from(languages, function (item) { return item.selected; }), [false, false, true]);
assert.equal(context.sourceLanguageItems([], translateLanguage)[0].selected, true);
var filters = { voice: ['Дубляж'], lang: ['Русский'], quality: ['4k'] };
var sourceComponent = { getFilterData: function () { return filters; } };
function clearVoice(field, value) { assert.equal(value, ''); filters[field] = []; }
context.initializeSourceVoice(sourceComponent, clearVoice);
assert.deepEqual(filters, { voice: [], lang: ['Русский'], quality: ['4k'] });
filters.voice = ['Дубляж'];
context.initializeSourceVoice(sourceComponent, clearVoice);
assert.deepEqual(filters.voice, ['Дубляж'], 'refresh preserves a manual choice');
context.initializeSourceVoice({ getFilterData: sourceComponent.getFilterData }, clearVoice);
assert.deepEqual(filters.voice, [], 'new source screen starts with any voice');
context.setupCinemaPlayer();
events.start({iptv:true});
events.start({tv:true});
cinema = false;
events.start({});
assert.equal(center.children.length, 0);
cinema = true;
context.Lampa.Select = { show: function () {} };
events.start({title:'Фильм'});
assert.ok(root.classes['lc-fixed-quality']);
assert.ok(root.classes['lc-compact-player']);
mediaEvents.videosize({height:2160});
assert.equal(panel.find('.lc-player-resolution').value, '4K UHD');
mediaEvents.videosize({height:1080});
assert.equal(panel.find('.lc-player-resolution').value, '1080p');
mediaEvents.levels({levels:[{},{}]});
assert.ok(!root.classes['lc-fixed-quality']);
events.start({quality:{hd:'a',sd:'b'}});
assert.equal(center.children.length, 2, 'switching episodes does not duplicate controls');
center.children.forEach(function (key) { key['hover:enter'](); });
assert.deepEqual(seeks, [false, true]);
body.children[0]['hover:enter']();
assert.equal(closed, 1);
controllerEvents.toggle({name:'player_panel'});
assert.notEqual(controller.up, oldUp);
controllerEvents.toggle({name:'select'});
assert.equal(controller.down, oldDown);
controllerEvents.toggle({name:'player_rewind'});
events.destroy();
assert.equal(controller.up, oldUp);
assert.equal(controller.down, oldDown);
assert.equal(center.children.length, 0);
assert.ok(!root.classes['lc-playing']);
assert.ok(!root.classes['lc-compact-player']);
console.log('Playback test passed: release metadata, quality, transport controls, controller restoration and lifecycle.');
