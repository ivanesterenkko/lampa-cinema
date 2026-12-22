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

(function deepSearch() {
    var calls=[], timers=[], dialog, launch, stops=0, seen=[], errors=[], back=0;
    var parser=context.Lampa.Parser={
        get:function (params,ok,fail) {calls.push({params:params,ok:ok,fail:fail});},
        clear:function () {stops++;}
    };
    context.Lampa.Select={show:function (d) {dialog=d;}};
    context.Lampa.Activity={push:function (params) {launch=params;}};
    context.setTimeout=function (fn) {timers.push(fn);return timers.length;};
    context.clearTimeout=function (id) {timers[id-1]=null;};
    context.installCinemaSearch();context.installCinemaSearch();
    var card={id:123,name:'Скам Франция',original_name:'SKAM France',seasons:[{season_number:2},{season_number:4}]};
    function select(n) {dialog.onSelect(dialog.items.filter(function (item) {return item.number===n;})[0]);}
    function success(data) {seen.push(data.Results);}
    function fail(error) {errors.push(error);}
    function result(title,h,seeds) {
        return {Title:title,MagnetUri:'magnet:?xt=urn:btih:'+h.repeat(40)+'&dn='+title,Seeders:seeds};
    }
    context.cinemaSearchMenu(card,true,function () {back++;});
    select(3);select(2);
    assert.equal(back,1);
    assert.equal(launch.cinema_target.season,3);
    assert.equal(launch.cinema_target.episode,2);
    assert.equal(card.title,undefined,'metadata is not modified');
    assert.equal(launch.search,'SKAM France S03');
    parser.get(launch,success,fail);
    assert.equal(calls.length,2,'limit concurrency');
    calls[1].ok({Results:[result('SKAM France S03E02','a',8)]});
    calls[0].ok({Results:[result('S03','A',2),result('S03 season','b',3)]});
    calls[0].fail('late error');
    calls[2].ok({Results:[result('S01-S04','c',1),null,{}]});
    calls[3].fail('offline');
    calls[4].ok({Results:[result('Сезон 3','d',9)]});
    assert.deepEqual(calls.map(function(c){return c.params.search;}),['SKAM France S03','SKAM France S03E02','SKAM France','Скам Франция','Скам Франция сезон 3']);
    assert.equal(seen.length,1);
    assert.equal(seen[0].length,4);
    assert.equal(seen[0][0].Seeders,8);
    assert.equal(errors.length,0);
    calls=[];parser.get(launch,success,fail);
    calls[0].ok({Results:[result('S03','a',3)]});
    timers[timers.length-1]();
    calls[1].ok({Results:[]});
    assert.equal(seen.length,2);assert.equal(seen[1].length,1);
    calls=[];parser.get(launch,success,fail);parser.clear();
    calls[0].ok({Results:[]});assert.equal(calls.length,2);assert.equal(seen.length,2);assert.equal(stops,1);
    calls=[];parser.get({search:'ordinary'},success,fail);
    assert.equal(calls.length,1);
    calls=[];parser.get(Object.assign({},launch,{search:'manual correction'}),success,fail);
    assert.equal(calls.length,1,'respect subsequent manual searches');
    calls=[];context.cinemaSearchMenu({title:'Film',original_title:'FILM',release_date:'2020-01-01'},false,function () {});
    parser.get(launch,success,fail);
    assert.deepEqual(calls.map(function (c) {return c.params.search;}),['FILM','FILM 2020']);
    calls[0].fail('failed');calls[1].fail('failed');assert.equal(errors.length,1);
    console.log('Enhanced search: season missing from metadata, 5 queries, 4 distinct releases, partial failure, timeout and cancellation passed.');
})();

(function imdbSearch() {
    var calls=[], lookups=[], results=[], errors=[], timers=[], settings={parser_torrent_type:'jackett',jackett_url:'test'};
    context.Lampa.Storage={field:function (name) {return settings[name];}};
    context.Lampa.Api={sources:{tmdb:{get:function (path,params,ok,fail) {lookups.push({path:path,ok:ok,fail:fail});}}}};
    context.setTimeout=function (fn,ms) {timers.push({fn:fn,ms:ms});return timers.length;};
    context.clearTimeout=function (id) {if (id) timers[id-1]=null;};
    var parser=context.Lampa.Parser={
        get:function (job,ok,fail) {calls.push({job:job,ok:ok,fail:fail});},
        clear:function () {}
    };
    context.installCinemaSearch();
    var card={movie:{id:123,original_name:'SKAM France',first_air_date:'2018-01-01'},cinema_origin:true,search:'SKAM France'};
    function run(params) {
        calls=[];
        parser.get(params,function (r) {results.push(r);},function (e) {errors.push(e);});
    }
    settings.jackett_url='https://jac.red';
    run(card);
    assert.equal(lookups[0].path,'tv/123/external_ids');
    assert.equal(calls.length,0);
    lookups[0].ok({imdb_id:'tt7920500'});
    assert.equal(calls.length,1);
    assert.deepEqual(Object.keys(calls[0].job).sort(),['from_search','other','search']);
    assert.equal(calls[0].job.from_search,true);
    assert.equal(calls[0].job.search,'tt7920500');
    var third='Стыд (Франция) (3 сезон: 1-10 серии из 10) / Skam France / 2019';
    calls[0].ok({Results:[{Title:third}],extra:1});
    assert.equal(calls.length,1);
    assert.equal(results[0].extra,1);
    results[0].Results[0].Title='mutated';
    run(card);
    assert.equal(lookups.length,1);
    assert.equal(calls.length,0);
    assert.equal(results[1].Results[0].Title,third);
    settings.jackett_url='other';
    run(card);
    calls[0].fail('403');
    assert.equal(calls[1].job,card);
    calls[1].ok({Results:[{Title:'ordinary'}]});
    assert.equal(results[2].Results[0].Title,'ordinary');
    run(card);
    timers.find(function(t){return t && t.ms===6000;}).fn();
    calls[1].ok({Results:[{Title:'fast'}]});
    calls[0].ok({Results:[{Title:'late'}]});
    assert.equal(results.length,4);
    run({movie:{id:123,title:'Film'},cinema_origin:true,search:'Film'});
    assert.equal(lookups[1].path,'movie/123/external_ids');
    parser.clear();lookups[1].ok({imdb_id:'tt1234567'});
    assert.equal(calls.length,0);
    run(Object.assign({},card,{clarification:true}));assert.equal(calls.length,1);
    run(Object.assign({},card,{from_search:true}));assert.equal(calls.length,1);
    run({movie:{external_ids:{imdb_id:'tt1234567'}},cinema_origin:true,search:'Film'});
    assert.equal(calls[0].job.search,'tt1234567');
    calls[0].ok({Results:[]});
    assert.equal(calls[1].job.search,'Film');
    parser.clear();
    run(Object.assign({},card,{cinema_target:{season:3}}));
    calls[0].ok({Results:[{Title:'S07',InfoHash:'A'.repeat(40),Seeders:2}]});
    calls[1].ok({Results:[{Title:third},{Title:'S07 HD',MagnetUri:'magnet:?xt=urn:btih:'+'a'.repeat(40),Seeders:5}]});
    assert.equal(results[4].Results.length,2);
    assert.equal(results[4].Results[0].Seeders,5);
    assert.equal(context.releaseMatch(results[4].Results[1].Title,3,1),'Сезон 3');
    settings.jackett_key='new';
    run(Object.assign({},card,{cinema_deep:true,cinema_query:card.search,cinema_target:{season:3}}));
    assert.equal(calls.length,1);
    assert.equal(calls[0].job.search,'tt7920500');
    calls[0].ok({Results:[]});
    assert.equal(calls.length,3);
    parser.clear();
    settings.parser_torrent_type='prowlarr';
    run(card);assert.equal(calls.length,1);
    assert.equal(errors.length,0);
    console.log('IMDb search passed: metadata, ID-only request, season 3, deduplication, cache, timeout, cancellation and fallback.');
})();
