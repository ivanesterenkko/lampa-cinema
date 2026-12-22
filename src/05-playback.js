    // Lampa owns transport, credentials and playback.
    function cinemaQueries(movie, target) {
        var original = movie.original_name || movie.original_title;
        var local = movie.name || movie.title;
        var queries = [];
        function clean(value) { return String(value || '').replace(/\s+/g,' ').trim(); }
        function add(value) {
            var name = clean(value);
            if (name && !queries.some(function (q) {return q.toLowerCase() === name.toLowerCase();})) queries.push(name);
        }
        original = clean(original) || clean(local);
        local = clean(local) || original;
        if (!original) return [];
        var s = target && +target.season, e = target && +target.episode;
        if (s > 0 && s < 1000 && s % 1 === 0) {
            var code = 'S' + (s < 10 ? '0' : '') + s;
            add(original + ' ' + code);
            if (e > 0 && e <= 9999 && e % 1 === 0) add(original + ' ' + code + 'E' + (e < 10 ? '0' : '') + e);
            add(original);
            add(local);
            add(local + ' сезон ' + s);
        } else {
            add(original);
            add(local);
            var year = String(movie.release_date || movie.first_air_date || '').slice(0,4);
            if (/^\d{4}$/.test(year)) add(original + ' ' + year);
            add(original.replace(/[.:,_!?()\[\]–—-]+/g,' '));
        }
        return queries.slice(0,5);
    }
    function mergeCinemaResults(batches) {
        var positions = Object.create(null), results = [];
        batches.forEach(function (batch) {
            batch.forEach(function (item) {
                if (!item || typeof item.Title !== 'string' || !item.Title.trim()) return;
                var magnet = String(item.MagnetUri || item.Link || '');
                var hash = /[?&]xt=urn:btih:([0-9a-f]{40}|[a-z2-7]{32})(?:&|$)/i.exec(magnet);
                var url = magnet || item.downloadUrl;
                var btih = hash ? hash[1] : String(item.InfoHash || item.infoHash || item.hash || '');
                var key = /^(?:[0-9a-f]{40}|[a-z2-7]{32})$/i.test(btih) ? 'h:'+btih.toLowerCase() : url ? 'u:'+url : '';
                if (!key && item.Size && item.Tracker) key = 't:'+JSON.stringify([item.Title,item.Size,item.Tracker]);
                if (!key || positions[key] === undefined) {
                    if (key) positions[key] = results.length;
                    results.push(item);
                } else {
                    var i = positions[key], old = results[i];
                    if ((+item.Seeders || 0) > (+old.Seeders || 0)) results[i] = item;
                }
            });
        });
        return results;
    }
    function installCinemaSearch() {
        var parser = Lampa.Parser;
        if (!parser || typeof parser.get !== 'function' || parser.get.lcEnhanced) return;
        var get = parser.get, clear = parser.clear, cancel;
        // Keep short-lived snapshots separate from the objects mutated by Lampa's filters.
        var cache = [], ids = [], scope;
        function field(name) { return Lampa.Storage && Lampa.Storage.field && Lampa.Storage.field(name); }
        function valid(value) { return typeof value === 'string' && /^tt[0-9]{7,10}$/.test(value) ? value : ''; }
        function request(params, ok, fail) {
            var movie = params && params.movie;
            var deep = movie && params.cinema_deep && params.search === params.cinema_query;
            var card = movie && !params.cinema_deep && !params.clarification && !params.from_search &&
                !params.cinema_native && (params.cinema_origin || inCinemaContext());
            if (cancel) cancel();
            if (!deep && !card) return get.apply(this, arguments);
            var jackett = field('parser_torrent_type') === 'jackett';
            var imdb = valid(movie.imdb_id) || valid((movie.external_ids || {}).imdb_id);
            var tmdb = Lampa.Api && Lampa.Api.sources && Lampa.Api.sources.tmdb;
            var series = movie.original_name || movie.first_air_date || movie.number_of_seasons || movie.media_type === 'tv' || movie.type === 'tv';
            var path = (series ? 'tv/' : 'movie/') + movie.id + '/external_ids';
            var lookup = tmdb && typeof tmdb.get === 'function' && /^[1-9]\d*$/.test(movie.id) &&
                (!movie.source || movie.source === 'tmdb' || movie.source === 'cub');
            if (!imdb && lookup) ids.some(function (pair) {
                if (pair.path === path) { imdb = pair.id; return true; }
            });
            var addId = jackett && (imdb || lookup) && !valid(params.search);
            if (!deep && !addId) return get.apply(this, arguments);
            var owner = this, queries = deep ? cinemaQueries(movie, params.cinema_target) : [params.search];
            if (!queries.length) return get.apply(this, arguments);
            // Run the unfiltered ID query alone before spending requests on titles.
            if (addId) {
                if (queries.length === 5) queries.splice(2,1);
                queries.unshift(null);
            }
            var batches = [], running = 0, cursor = 0, successes = 0, closed = false, timer, lookupTimer, idTimer, waitingId = !!addId;
            var original, firstError;
            var config = JSON.stringify(['parser_use_link','jackett_url','jackett_key','jackett_url_two',
                'jackett_key_two','jackett_interview'].map(field));
            if (config !== scope) { cache = []; scope = config; }
            function stop() {
                closed = true;
                clearTimeout(timer); clearTimeout(lookupTimer); clearTimeout(idTimer);
                if (cancel === stop) cancel = null;
            }
            function finish() {
                if (closed) return;
                stop();
                if (!successes) return fail(firstError || 'Источники не ответили. Повторите поиск позже.');
                var results = mergeCinemaResults(batches);
                try { if (deep && Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Ответов на запросы ' + successes + '/' + queries.length + ' · Раздач ' + results.length); } catch (ignore) {}
                var response = {};
                if (original) Object.keys(original).forEach(function (key) {response[key] = original[key];});
                response.Results = results;
                ok(response);
            }
            function start(i) {
                var job = {}, settled = false, byId = queries[i] === null;
                running++;
                function done(data, error) {
                    if (closed || settled) return;
                    settled = true;
                    running--;
                    if (data && Array.isArray(data.Results)) {
                        batches[i] = data.Results;
                        if (!deep && (!byId || !original)) original = data;
                        successes++;
                    } else if (error) firstError = error;
                    if (byId) {
                        clearTimeout(idTimer);
                        waitingId = false;
                        var target = params.cinema_target;
                        var found = batches[i] && batches[i].some(function (row) {
                            return row && typeof row.Title === 'string' && row.Title.trim() &&
                                (!target || !target.season || releaseMatch(row.Title, target.season, target.episode));
                        });
                        if (!deep && found) return finish();
                    }
                    pump();
                }
                function send() {
                    try { get.call(owner,job,function (data) {
                        if (byId && !closed && !settled && scope === config && data && Array.isArray(data.Results) &&
                            data.Results.length && data.Results.length <= 300) {
                            try {
                                cache.unshift({id:job.search,until:Date.now()+600000,json:JSON.stringify(data.Results)});
                                if (cache.length > 12) cache.pop();
                            } catch (ignore) {}
                        }
                        done(data);
                    },function (error) {done(null,error);}); }
                    catch (error) {if (settled) throw error; done(null);}
                }
                function searchId(id) {
                    if (closed || settled) return;
                    if (!id) return done(null);
                    // from_search suppresses title, year, category and series filters in Jackett.
                    job = {search:id,from_search:true,other:true};
                    idTimer = setTimeout(function () {done(null, 'IMDb: превышено время ожидания');}, 6000);
                    for (var n=0; n<cache.length; n++) {
                        if (cache[n].id === id && cache[n].until > Date.now()) return done({Results:JSON.parse(cache[n].json)});
                    }
                    send();
                }
                if (byId) {
                    if (imdb) return searchId(imdb);
                    var resolved = false;
                    function resolve(data) {
                        if (closed || resolved) return;
                        resolved = true;
                        clearTimeout(lookupTimer);
                        var id = valid(data && data.imdb_id);
                        if (id) {
                            ids.unshift({path:path,id:id});
                            if (ids.length > 100) ids.pop();
                        }
                        searchId(id);
                    }
                    lookupTimer = setTimeout(resolve,2000);
                    try { tmdb.get(path,{},resolve,function () {resolve();}); }
                    catch (error) {if (resolved) throw error; resolve();}
                    return;
                }
                if (!deep) job = params;
                else {
                    Object.keys(params).forEach(function (key) {job[key] = params[key];});
                    job.cinema_deep = false;
                    job.search = job.search_one = job.search_two = queries[i];
                    job.clarification = true;
                }
                send();
            }
            function pump() {
                while (!closed && running < 2 && (!waitingId || !cursor) && cursor < queries.length) start(cursor++);
                if (!running && cursor === queries.length) finish();
            }
            cancel = stop;
            timer = setTimeout(finish,18000);
            pump();
        }
        request.lcEnhanced = true;
        parser.get = request;
        if (typeof clear === 'function') parser.clear = function () {
            if (cancel) cancel();
            return clear.apply(this,arguments);
        };
    }
    function cinemaSearchMenu(card, series, back) {
        var movie = {};
        Object.keys(card).forEach(function (key) { movie[key] = card[key]; });
        movie.title = movie.title || movie.name;
        movie.original_title = movie.original_title || movie.original_name || movie.title;
        movie.genres = Array.isArray(movie.genres) ? movie.genres.filter(Boolean) : [];
        if (series) {
            movie.original_name = movie.original_name || movie.original_title;
            if (!(movie.number_of_seasons > 0)) movie.number_of_seasons = 1;
        }
        function launch(season, episode) {
            var target = season ? {season:season,episode:episode || 0} : null;
            var query = cinemaQueries(movie,target)[0];
            back();
            if (!query) return;
            Lampa.Activity.push({component:'torrents',title:'Источники',movie:movie,page:1,url:'',
                cinema_origin:true,cinema_target:target,cinema_deep:true,cinema_query:query,
                search:query,search_one:movie.title,search_two:movie.original_title,clarification:true});
        }
        function numbers(season, first) {
            var items = [{title:season ? 'Искать весь сезон' : 'Искать все сезоны',all:true}];
            if (first > 1) items.push({title:'Предыдущие номера',offset:first-12});
            for (var n=first; n<first+12 && n<=999; n++) items.push({title:(season ? 'Серия ' : 'Сезон ')+n,number:n});
            if (n<=999) items.push({title:'Следующие номера',offset:n});
            Lampa.Select.show({title:season ? 'Сезон '+season : 'Расширенный поиск',items:items,onSelect:function (item) {
                if (item.offset) return numbers(season,item.offset);
                if (item.all) return launch(season,0);
                if (season) launch(season,item.number);
                else numbers(item.number,1);
            },onBack:function () {
                if (season) numbers(0,1+12*Math.floor((season-1)/12));
                else back();
            }});
        }
        if (series) numbers(0,1);
        else launch(0,0);
    }
    // Classify explicit season / episode markers. Missing evidence is not a mismatch.
    function releaseMatch(title, season, episode) {
        if (!(season > 0 && season < 1000 && season % 1 === 0)) return '';
        var text = String(title || '').slice(0, 1024).toLowerCase().replace(/[_/]/g, ' ').replace(/[–—−]/g, '-');
        var pattern = /(?:^|[^a-zа-яё0-9])(?:s(?:easons?|aisons?)?|сезон(?:ы|а)?)[ .:#-]*(\d{1,3})(?:\s*-\s*s?(\d{1,3}))?(?!\d)(?:[ .:,-]*(?:e(?:p(?:isodes?)?)?|épisodes?|серии|серия)[ .:]*(\d{1,4})(?:\s*-\s*e?(\d{1,4}))?(?!\d))?/g;
        var match, best = 0;
        text = text.replace(/(?:^|[^\da-zа-яё])(\d{1,2})x(\d{1,3})(?!\d)/g,' s$1e$2')
            .replace(/(?:^|[^\da-zа-яё])(\d{1,2})(?:-й)?\s+сезон(?![а-яё])/g,' s$1');
        while ((match = pattern.exec(text))) {
            var a = +match[1], b = +(match[2] || match[1]);
            if (!a || b < a || season < a || season > b) continue;
            if (a !== b) best = Math.max(best, 1);
            else if (!match[3]) best = Math.max(best, 2);
            else if (+episode >= +match[3] && +episode <= +(match[4] || match[3])) best = 3;
        }
        return ['', 'Включает сезон ' + season, 'Сезон ' + season, 'С' + season + ' · Э' + episode][best];
    }

    // Keep the original result element, its actions, context menu and lazy loading.
    function cinemaSourceInfo(title, probe) {
        var text = (probe.resolution || '') + ' ' + title;
        var quality = /2160|\b4k\b|\buhd\b/i.test(text) ? '4K UHD' : /1080/i.test(text) ? '1080p' : /720/i.test(text) ? '720p' : /[0-9]/.test(probe.resolution || '') ? probe.resolution : '';
        var range = /dolby vision|\bdv\b/i.test(text) ? 'Dolby Vision' : /hdr10\+/i.test(text) ? 'HDR10+' : /hdr10/i.test(text) ? 'HDR10' : /hdr/i.test(text) ? 'HDR' : /\bsdr\b/i.test(text) ? 'SDR' : '';
        var format = title.match(/(?:blu[ -]?ray |bd)?remux|blu[ -]?ray|web[ .-]?(?:dl|rip)|bd(?:rip|mux)|hdtv|dvd(?:rip)?/i);
        var audio = probe.audio || (/дубляж|дублиров|\bdub\b/i.test(title) ? 'Дубляж' : /многоголос/i.test(title) ? 'Многоголосый' : /оригинал/i.test(title) ? 'Оригинал' : '');
        var channels = title.match(/\b[257]\.1\b|стерео|stereo/i);
        return [[probe.tracker, format ? format[0] : ''], [quality, range], [audio, probe.channels || (channels ? channels[0] : '')], [probe.size, probe.seeds ? 'Сиды: ' + probe.seeds : '']];
    }

    function layoutSourceRow(node, target) {
        if (node.querySelector('.lc-file-grid')) return;
        function read(selector) {
            var field = node.querySelector(selector);
            return field ? field.textContent.trim() : '';
        }
        var title = read('.torrent-item__title');
        if (!title) return;
        var cells = cinemaSourceInfo(title, {
            resolution: $(node).find('.m-resolution').map(function () { return this.textContent.trim(); }).get().join(' '), audio: read('.m-audio'), channels: read('.m-channels'),
            tracker: read('.torrent-item__tracker'), size: read('.torrent-item__size'), seeds: read('.torrent-item__seeds span')
        });
        var match = target && releaseMatch(title, target.season, target.episode);
        if (match) cells[0][1] = match + (cells[0][1] ? ' · ' + cells[0][1] : '');
        var grid = $('<div class="lc-file-grid"></div>');
        cells.forEach(function (pair) {
            var cell = $('<div></div>');
            cell.append($('<strong></strong>').text(pair[0] || '—'));
            if (pair[1]) cell.append($('<small></small>').text(pair[1]));
            grid.append(cell);
        });
        grid.append('<span aria-hidden="true">›</span>');
        $(node).prepend(grid).addClass('lc-file-row').attr('title', title);
    }

    function sourceProgress(root, movie) {
        var card = root.find('.explorer-card__body');
        card.find('.lc-file-summary').remove();
        var summary = $('<div class="lc-file-summary"></div>'), minutes = Number(movie.runtime);
        var meta = [String(movie.release_date || movie.first_air_date || '').slice(0, 4)];
        if (minutes > 0) meta.push((minutes >= 60 ? Math.floor(minutes / 60) + ' ч ' : '') + (minutes % 60 ? minutes % 60 + ' мин' : ''));
        meta.push(root.find('.explorer-card__head-age').text());
        summary.text(meta.filter(Boolean).join('  ·  '));
        var info = continueDetails(movie);
        var resume = watchInfo(movie, info, watchState(), creditsCompleted());
        if (resume && resume.next) summary.append($('<div></div>').text(continueCaption(resume)));
        else if (info.progress >= 100) summary.append('<div>✓ Просмотрено</div>');
        else if (info.progress || info.time) {
            var percent = info.progress || Math.min(100, 100 * info.time / (info.duration || minutes * 60 || info.time));
            var bar = $('<div class="lc-file-progress"><i></i></div>');
            bar.find('i').css('width', percent + '%');
            function pad(n) { return n < 10 ? '0' + n : String(n); }
            var time = Math.floor(info.time);
            var position = time ? 'Продолжить с ' + pad(Math.floor(time / 3600)) + ':' + pad(Math.floor(time / 60) % 60) + ':' + pad(time % 60) : 'Просмотрено ' + Math.round(percent) + '%';
            summary.append(bar).append($('<div></div>').text((info.episode ? 'S' + info.season + ' E' + info.episode + ' · ' : '') + position));
        }
        card.append(summary);
    }

    function sourceLanguageLabel(values) {
        var languages = [].concat(values || []).filter(Boolean);
        if (!languages.length) return 'Язык озвучки';
        return 'Язык озвучки · ' + languages[0] + (languages.length > 1 ? ' +' + (languages.length - 1) : '');
    }

    function sourceLanguageItems(selected, translate) {
        // Lampa stores translated filter names, not ISO codes.
        var codes = 'ru en fr uk de es it ja ko zh be af sq ar az hy ba bg bn bs ca ce cs da ka el et fa fi ga gl gn he hi hr hu id is kk ks ku ky lt lv mi mk mn mt no ne nl pa pl ps pt ro si sk sl sm so sr sv sw ta tg th tk tr tt ur uz vi yi';
        var items = [{ title: 'Все языки', value: '', selected: !selected.length }];
        codes.split(' ').forEach(function (code) {
            var key = 'filter_lang_' + code, value = translate(key);
            if (value && value !== key) items.push({ title: value, value: value, selected: selected.indexOf(value) !== -1 });
        });
        return items;
    }

    function initializeSourceVoice(component, apply) {
        if (component.lcVoiceInitialized) return;
        component.lcVoiceInitialized = true;
        var current = component.getFilterData() || {};
        if (current.voice && current.voice.length) apply('voice', '');
    }

    var sourceObserver;
    function setupSourceScreen(object) {
        if (sourceObserver) { sourceObserver.disconnect(); sourceObserver = null; }
        if (!object || !object.activity || !window.MutationObserver || window.innerWidth < 800 || window.innerHeight > window.innerWidth) return;
        var component = object.activity.component;
        if (!component || !component.render) return;
        var root = $(component.render()), head = root.find('.explorer__files-head');
        if (!root.is('.explorer') || !head.length || root.hasClass('explorer--fullsize')) return;
        function updateFilters() {
            var data = component.getFilterData() || {};
            var quality = [].concat(data.quality || []);
            head.find('.lc-quality').each(function () {
                var value = $(this).attr('data-quality');
                $(this).toggleClass('lc-picked', value ? quality.indexOf(value) !== -1 : !quality.length);
            });
            var language = head.find('.lc-language'), label = sourceLanguageLabel(data.lang);
            if (language.text() !== label) language.text(label);
            var active = Object.keys(data).some(function (key) {
                var value = data[key];
                return key !== 'quality' && key !== 'lang' && !!(Array.isArray(value) ? value.length : value);
            });
            head.find('.lc-source-more').toggleClass('lc-extra-active', active);
        }
        function apply(field, value) {
            var data = component.getFilterData() || {};
            if (field) data[field] = value ? [value] : [];
            else data = {};
            object.page = 1;
            component.setFilterData(data);
            component.buildFilterd();
            component.applyFilter();
            refresh();
            component.start();
        }
        function filters() {
            var line = $('<div class="lc-file-options"></div>');
            ['', '4k', '1080p', '720p'].forEach(function (value, index) {
                var key = $('<div class="selector lc-quality"></div>').attr('data-quality', value).text(['Все', '4K UHD', '1080p', '720p'][index]);
                key.on('hover:enter', function () { apply('quality', value); });
                line.append(key);
            });
            if (Lampa.Lang && Lampa.Lang.translate && Lampa.Select && Lampa.Select.show) {
                var language = $('<div class="selector lc-language" role="button"></div>');
                var more = $('<div class="selector lc-source-more" role="button" aria-label="Ещё настройки источников">•••</div>');
                function menu(title, items, onSelect, key) {
                    Lampa.Select.show({
                        title: title, items: items, onSelect: onSelect,
                        onBack: function () {
                            Lampa.Controller.toggle('content');
                            if (window.Navigator && Navigator.focus && key[0].offsetParent) Navigator.focus(key[0]);
                        }
                    });
                }
                language.on('hover:enter', function () {
                    var langs = [].concat((component.getFilterData() || {}).lang || []);
                    menu('Язык озвучки', sourceLanguageItems(langs, function (name) { return Lampa.Lang.translate(name); }),
                        function (item) { apply('lang', item.value); }, language);
                });
                more.on('hover:enter', function () {
                    var data = component.getFilterData() || {};
                    var items = [];
                    function nativeAction(name, title, caption) {
                        var key = head.find('.filter--' + name);
                        if (key.length && !key.hasClass('hide')) items.push({ title: title, subtitle: safe(caption || ''), action: name });
                    }
                    var card = object.movie || object.card;
                    if (card && Lampa.Parser && Lampa.Parser.get && Lampa.Parser.get.lcEnhanced) items.push({title:'Расширенный поиск', action:'deep'});
                    nativeAction('sort', 'Сортировка', head.find('.filter--sort > div').text());
                    items.push({ title: 'Озвучка', subtitle: safe([].concat(data.voice || []).join(', ') || 'Любая'), action: 'voice' });
                    nativeAction('filter', 'Все фильтры', head.find('.filter--filter > div').text());
                    nativeAction('search', 'Уточнить поиск', head.find('.filter--search > div').text());
                    items.push({ title: 'Сбросить фильтры', action: 'reset' });
                    menu('Настройки источников', items, function (item) {
                        if (item.action === 'deep') return cinemaSearchMenu(card, kind(card,'movie') === 'tv' || !!card.original_name, function () { Lampa.Controller.toggle('content'); });
                        if (item.action === 'reset') { apply(null); return; }
                        if (item.action !== 'voice') { head.find('.filter--' + item.action).trigger('hover:enter'); return; }
                        var options = ['','dubbing','polyphonic','two','amateur'].map(function (suffix) {
                            var value = suffix ? Lampa.Lang.translate('torrent_parser_voice_' + suffix) : '';
                            return { title: value || 'Любая', value: value, selected: value ? (data.voice || []).indexOf(value) !== -1 : !(data.voice || []).length };
                        });
                        menu('Озвучка', options, function (option) { apply('voice', option.value); }, more);
                    }, more);
                });
                line.append(language).append(more);
                head.addClass('lc-compact-filters');
            }
            head.append(line);
        }
        function refresh() {
            // Lampa hides its entire toolbar for a zero-result search.
            var movie = object.movie || object.card, footer = root.find('.empty__footer').first();
            if (footer.length && movie && Lampa.Parser && Lampa.Parser.get && Lampa.Parser.get.lcEnhanced &&
                Lampa.Select && Lampa.Select.show && !footer.find('.lc-deep-search').length) {
                var retry = $('<div class="simple-button selector lc-deep-search"><span>Расширенный поиск</span></div>');
                retry.on('hover:enter',function () {
                    cinemaSearchMenu(movie,kind(movie,'movie') === 'tv' || !!movie.original_name,function () {Lampa.Controller.toggle('content');});
                });
                footer.append(retry);
                var screen = Lampa.Activity.active();
                if (screen && screen.activity === object.activity && Lampa.Controller.collectionAppend) Lampa.Controller.collectionAppend(retry);
            }
            if (!root.find('.torrent-item,.empty-filter').length) return;
            if (!head.find('.lc-file-labels').length) {
                root.addClass('lc-sources');
                var back = $('<div class="selector lc-source-back" aria-label="Назад">←</div>');
                back.on('hover:enter', function () { Lampa.Activity.backward(); });
                root.find('.explorer__card').prepend($('<div class="lc-source-title">Источники</div>').prepend(back));
                if (['getFilterData','setFilterData','buildFilterd','applyFilter','start'].every(function (key) { return typeof component[key] === 'function'; })) filters();
                head.append('<div class="lc-file-grid lc-file-labels"><div>Источник</div><div>Качество</div><div>Звук</div><div>Размер</div><span></span></div>');
                var active = Lampa.Activity.active();
                if (active && active.activity === object.activity && Lampa.Controller.enabled().name === 'content' && Lampa.Controller.collectionAppend) {
                    Lampa.Controller.collectionAppend(root.find('.lc-source-back,.lc-file-options .selector'));
                }
                if (Lampa.Layer && Lampa.Layer.update) Lampa.Layer.update(root[0]);
            }
            if (head.find('.lc-file-options').length) {
                initializeSourceVoice(component, apply);
                updateFilters();
            }
            root.find('.torrent-item:not(.lc-file-row)').each(function () { layoutSourceRow(this, object.cinema_target); });
            var history = root.find('.watched-history');
            if (history.length) {
                history.addClass('lc-empty-history');
                var hadFocus = history.hasClass('focus');
                if (hadFocus && Lampa.Controller.enabled().name === 'content' && window.Navigator && Navigator.focus) {
                    var first = root.find('.lc-file-row').first()[0] || head.find('.lc-quality').first()[0];
                    if (first) Navigator.focus(first);
                }
            }
        }
        sourceProgress(root, object.movie || object.card || {});
        refresh();
        var pending = false;
        var observer = sourceObserver = new window.MutationObserver(function (mutations) {
            if (pending) return;
            for (var i = 0; i < mutations.length; i++) {
                if (mutations[i].addedNodes.length && !$(mutations[i].target).closest('.lc-file-row,.lc-file-options,.lc-file-summary').length) {
                    if (!window.requestAnimationFrame) { refresh(); break; }
                    pending = true;
                    window.requestAnimationFrame(function () {
                        pending = false;
                        if (sourceObserver === observer) refresh();
                    });
                    break;
                }
            }
        });
        sourceObserver.observe(root[0], { childList: true, subtree: true });
    }

    function setupCinemaPlayer() {
        if (Lampa.Modal && Lampa.Modal.listener && Lampa.Modal.listener.follow) {
            Lampa.Modal.listener.follow('update', function (event) {
                if (!event || !event.html) return;
                var modal = $(event.html), files = modal.find('.torrent-files');
                var enabled = files.length && $('body').hasClass('lc-torrent-active') && window.innerWidth >= 800 && window.innerWidth > window.innerHeight;
                modal.toggleClass('lc-files-modal', !!enabled);
                if (enabled) {
                    var count = files.find('.torrent-file,.torrent-serial').length;
                    modal.find('.modal__title').text(count === 1 ? 'Начать просмотр' : 'Выберите файл · ' + count);
                }
            });
        }
        var player = Lampa.Player, video = Lampa.PlayerVideo, controller = Lampa.Controller;
        if (!player || !player.render || !player.listener || !player.listener.follow || !video || !controller) return;
        var root, panel, restore, openFooter;
        function reset() {
            if (restore) restore();
            if (root) { root.removeClass('lc-playing lc-fixed-quality lc-compact-player lc-show-stats'); root.find('.lc-player-extra').remove(); }
            root = panel = openFooter = null;
        }
        function button(label, path, action, className) {
            var item = $('<div class="button selector lc-player-extra ' + className + '" aria-label="' + label + '"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="' + path + '"/></svg></div>');
            item.on('hover:enter', action);
            return item;
        }
        function moreOptions() {
            var owner = panel, actions = [];
            function resume() {
                if (!owner || owner !== panel) return false;
                controller.toggle('player_panel');
                var more = owner.find('.lc-player-more')[0];
                if (more && window.Navigator && Navigator.focus) Navigator.focus(more);
                return true;
            }
            function volume(input) {
                var levels = [], current = Math.round(Number(input.val()) * 10);
                for (var i = 10; i >= 0; i--) levels.push({ title: i * 10 + ' %', value: i / 10, selected: current === i });
                Lampa.Select.show({ title: 'Громкость', items: levels, onBack: moreOptions, onSelect: function (item) {
                    if (resume()) input.val(item.value).trigger('input');
                } });
            }
            if (!owner) return;
            owner.find('.player-panel__left .button,.player-panel__tv-visible .button').each(function () {
                var key = $(this);
                if (key.is('.hide,.player-panel__quality,.player-panel__tracks,.player-panel__subs,.lc-player-more') || key.parentsUntil(owner, '.hide').length) return;
                var title = key.find('.tooltip').text().trim();
                if (key.is('.player-panel__playlist')) title = 'Список воспроизведения';
                if (key.is('.player-panel__fullscreen')) title = 'Полноэкранный режим';
                if (key.is('.player-panel__settings')) title = 'Настройки плеера';
                if (key.is('.player-panel__pip')) title = 'Картинка в картинке';
                if (!title) return;
                actions.push({ title: safe(title), onSelect: function () {
                    if (!resume()) return;
                    var input = key.find('.player-panel__volume-range');
                    if (input.length) volume(input);
                    else key.trigger('hover:enter');
                } });
            });
            if (root.find('.player-info__values').length) {
                var stats = root.hasClass('lc-show-stats');
                actions.push({ title: stats ? 'Скрыть статистику' : 'Показать статистику', onSelect: function () {
                    if (resume()) root.toggleClass('lc-show-stats', !stats);
                } });
            }
            Lampa.Select.show({ title: 'Дополнительно', items: actions, onBack: resume });
        }
        function start(data) {
            reset();
            if (!data || data.iptv || data.tv || !inCinemaContext() || !video.rewind || !player.close || (Lampa.Platform && Lampa.Platform.screen && Lampa.Platform.screen('mobile'))) return;
            var html = $(player.render()), controls = html.find('.player-panel');
            if (!controls.find('.player-panel__center .player-panel__playpause').length || !controls.find('.player-panel__timeline').length) return;
            root = html.addClass('lc-playing');
            panel = controls;
            var right = panel.find('.player-panel__tv-visible');
            if (right.length && Lampa.Select && Lampa.Select.show && right.find('.player-panel__settings').length) {
                root.addClass('lc-compact-player');
                right.append(button('Дополнительно', 'M4 12h.1M12 12h.1M20 12h.1', moreOptions, 'lc-player-more'));
            }
            root.toggleClass('lc-fixed-quality', !data.quality || Object.keys(data.quality).length < 2);
            var center = panel.find('.player-panel__center');
            center.prepend(button('Назад', 'M11 5v14L2 12zM21 5v14l-9-7z', function () { video.rewind(false); }, 'lc-skip'));
            center.append(button('Вперёд', 'M13 5v14l9-7zM3 5v14l9-7z', function () { video.rewind(true); }, 'lc-skip'));
            panel.find('.player-panel__body').append(button('Источники', 'M21 12H3m8-8-8 8 8 8', function () { player.close(); }, 'lc-player-back').append('<span>Источники</span>'));
            panel.find('.player-panel__body').append($('<div class="lc-player-extra lc-now"></div>').text(data.title || data.name || ''));
        }
        player.listener.follow('start', function (data) { try { start(data); } catch (ignore) { reset(); } });
        player.listener.follow('destroy', reset);
        if (video.listener && video.listener.follow) video.listener.follow('levels', function (event) {
            if (root && event && event.levels && Object.keys(event.levels).length > 1) root.removeClass('lc-fixed-quality');
        });
        if (video.listener && video.listener.follow) video.listener.follow('videosize', function (size) {
            if (!panel || !size || !size.height) return;
            var badge = panel.find('.lc-player-resolution');
            if (!badge.length) {
                badge = $('<div class="lc-player-extra lc-player-resolution"></div>');
                panel.find('.player-panel__body').append(badge);
            }
            badge.text(size.height === 2160 ? '4K UHD' : size.height + 'p');
        });
        // Keep Lampa's own play, timeline, tracks, quality and playlist controllers.
        if (controller.listener && controller.listener.follow) controller.listener.follow('toggle', function (event) {
            if (restore) restore();
            if (!panel || (event.name !== 'player_panel' && event.name !== 'player_rewind') || !controller.enabled || !window.Navigator || !Navigator.focus) return;
            var current = controller.enabled().controller;
            if (!current) return;
            var up = current.up, down = current.down;
            if (event.name === 'player_rewind') {
                current.up = function () { controller.toggle('player_panel'); };
                current.down = function () { if (openFooter) openFooter(); else if (down) down.call(current); };
                restore = function () { current.up = up; current.down = down; restore = null; };
                return;
            }
            openFooter = down && function () { down.call(current); };
            function move(dir, fallback) {
                var nodeInFocus = Navigator.getFocusedElement && Navigator.getFocusedElement();
                var focused = nodeInFocus && panel[0].contains(nodeInFocus) ? $(nodeInFocus) : panel.find('.selector.focus').first();
                if (!focused.length) focused = panel.find('.player-panel__playpause');
                var top = focused.is('.lc-player-back,.player-panel__quality');
                var mid = focused.closest('.player-panel__center').length;
                var target = '';
                if (dir < 0 && top) { controller.toggle('player'); return; }
                if (dir < 0) target = mid ? '.lc-player-back' : '.player-panel__playpause';
                if (dir > 0 && top) target = '.player-panel__playpause';
                if (dir > 0 && mid) target = '.player-panel__tv-visible .button:not(.hide)';
                if (dir > 0 && mid && panel.find('.player-panel__tracks:visible').length) target = '.player-panel__tracks';
                var node = target && panel.find(target).not('.player-panel__quality').filter(':visible').first()[0];
                if (node) Navigator.focus(node);
                else if (dir > 0 && !top && !panel.hasClass('panel--norewind')) controller.toggle('player_rewind');
                else if (fallback) fallback.call(current);
            }
            current.up = function () { move(-1, up); };
            current.down = function () { move(1, down); };
            restore = function () { current.up = up; current.down = down; restore = null; };
        });
    }
