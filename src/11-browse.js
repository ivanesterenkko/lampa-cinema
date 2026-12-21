        var filterCountries = [{ title: 'Любая страна', value: '' }, { title: 'США', value: 'US' }, { title: 'Россия', value: 'RU' }, { title: 'Великобритания', value: 'GB' }, { title: 'Франция', value: 'FR' }, { title: 'Южная Корея', value: 'KR' }, { title: 'Япония', value: 'JP' }, { title: 'Германия', value: 'DE' }, { title: 'Испания', value: 'ES' }];
        function applyFilter(key, value) { filter[key] = value; filterFocus = key; showBrowse(true); }
        function clearYear() { filter.year = ''; filterFocus = 'year'; showBrowse(true); }
        function yearOptions() {
            var result = [], latest = new Date().getFullYear() + 2;
            for (var year = latest; year >= 1900; year--) result.push({ title: String(year), value: String(year) });
            return result;
        }
        function filterGenre(type) {
            var ids = [];
            GENRES.forEach(function (genre) { if (filter.genre.indexOf(genre.title) >= 0 && genre[type] && ids.indexOf(String(genre[type])) < 0) ids.push(String(genre[type])); });
            return ids.join('|');
        }
        function filterParams(params, type) {
            var dateKey = type === 'tv' ? 'first_air_date' : 'primary_release_date';
            if (filter.year) params.filter[type === 'tv' ? 'first_air_date_year' : 'primary_release_year'] = filter.year;
            if (filter.country) params.filter.with_origin_country = filter.country;
            if (filter.rating) { params.filter['vote_average.gte'] = filter.rating; params.filter['vote_count.gte'] = '50'; }
            if (filter.sort) params.filter.sort_by = filter.sort === 'date' ? dateKey + '.desc' : filter.sort === 'old' ? dateKey + '.asc' : filter.sort === 'name' ? (type === 'tv' ? 'name.asc' : 'title.asc') : filter.sort;
            if (object.cinema_masterpieces) { params.filter['vote_average.gte'] = '8.5'; params.filter['vote_count.gte'] = '200'; }
        }
        function filtersActive() { return !!(filter.year || filter.country || filter.genre.length || filter.rating || filter.sort); }
        var browseRun = 0, browseTimers = [];
        function cancelBrowse() {
            browseRun++;
            browseTimers.forEach(function (timer) { clearTimeout(timer); });
            browseTimers = [];
        }
        function browseRequest(path, params, success, failure, validate) {
            var run = browseRun, done = false;
            var timer = setTimeout(function () { complete(null); }, 12000);
            browseTimers.push(timer);
            function complete(data) {
                if (done || destroyed || run !== browseRun) return;
                done = true;
                clearTimeout(timer);
                var index = browseTimers.indexOf(timer);
                if (index >= 0) browseTimers.splice(index,1);
                if (data && (validate ? validate(data) : Array.isArray(data.results))) success(data);
                else failure();
            }
            try { Lampa.Api.sources.tmdb.get(path, params, complete, function () { complete(null); }); }
            catch (error) { if (done) throw error; complete(null); }
        }
        function showBrowse(reset) {
            if (destroyed || (loading && !reset)) return;
            cancelBrowse();
            if (reset) {
                browsePage = 1; navigationRows = []; content.empty(); last = false;
                mixedTotals = { movie: 500, tv: 500 };
                var heading = page === 'movie' ? 'Фильмы' : page === 'tv' ? 'Сериалы' : page === 'search' ? 'Поиск' : object.title || 'Подборка';
                content.append('<div class="lc-page-title">' + safe(heading) + '</div>');
                if (object.cinema_mixed && !object.cinema_theme && (!object.cinema_genre_movie || !object.cinema_genre_tv)) content.append('<div class="lc-subtitle">В TMDB для этого жанра доступен только один тип контента.</div>');
                if (!object.cinema_path) {
                    var countryName = filterCountries.filter(function (country) { return country.value === filter.country; })[0];
                    var genreChoices = GENRES.filter(function (genre) { return !genre.theme && (object.cinema_mixed ? genre.movie || genre.tv : genre[browseType]); }).map(function (genre) { return { title: genre.title, value: genre.title }; });
                    var sortChoices = [{ title: 'По популярности', value: '' }, { title: 'Сначала новые', value: 'date' }, { title: 'Сначала старые', value: 'old' }, { title: 'По рейтингу', value: 'vote_average.desc' }, { title: 'По названию', value: 'name' }];
                    var sortName = sortChoices.filter(function (choice) { return choice.value === filter.sort; })[0];
                    var definitions = [
                        { key: 'year', filter: true, active: !!filter.year, title: filter.year || 'Год', action: function () { selectOptions('Год', [{ title: 'Любой год', value: '' }].concat(yearOptions()), filter.year, function (value) { applyFilter('year', value); }); }, clear: clearYear, clearLabel: 'год' },
                        { key: 'country', filter: true, active: !!filter.country, title: filter.country && countryName ? countryName.title : 'Страна', action: function () { selectOptions('Страна', filterCountries, filter.country, function (v) { applyFilter('country', v); }); }, clear: function () { applyFilter('country', ''); }, clearLabel: 'страну' },
                        { key: 'genre', filter: true, active: !!filter.genre.length, title: filter.genre[0] || 'Жанр', action: function () { selectOptions('Жанр', [{ title: 'Любой жанр', value: '' }].concat(genreChoices), filter.genre[0] || '', function (v) { applyFilter('genre', v ? [v] : []); }); }, clear: function () { applyFilter('genre', []); }, clearLabel: 'жанр' },
                        { key: 'rating', filter: true, active: !!filter.rating, title: filter.rating ? Number(filter.rating).toFixed(1) + '+' : 'Рейтинг', action: function () { selectOptions('Рейтинг TMDB', [{ title: 'Любой рейтинг', value: '' }, { title: 'От 6', value: '6' }, { title: 'От 7', value: '7' }, { title: 'От 8', value: '8' }, { title: 'От 8.5', value: '8.5' }, { title: 'От 9', value: '9' }], filter.rating, function (v) { applyFilter('rating', v); }); }, clear: function () { applyFilter('rating', ''); }, clearLabel: 'рейтинг' },
                        { key: 'sort', filter: true, icon: 'sort', active: !!filter.sort, title: filter.sort && sortName ? sortName.title : 'Сортировка', action: function () { selectOptions('Сортировка', sortChoices, filter.sort, function (v) { applyFilter('sort', v); }); }, clear: function () { applyFilter('sort', ''); }, clearLabel: 'сортировку' }
                    ];
                    if (page === 'browse' && (object.cinema_genre || object.cinema_genre_movie || object.cinema_genre_tv || object.cinema_theme)) definitions = definitions.filter(function (definition) { return definition.key !== 'genre'; });
                    if (filtersActive()) definitions.push({ key: 'reset', title: 'Сбросить', action: function () { filter = { year: '', country: '', genre: [], rating: '', sort: '' }; filterFocus = 'year'; showBrowse(true); } });
                    addControls(definitions);
                }
            }
            if (object.cinema_theme && !keywordIds) {
                loading = true;
                browseRequest('search/keyword', { query: 'lgbt', page: 1 }, function (data) {
                    loading = false;
                    if (destroyed) return;
                    keywordIds = (data.results || []).filter(function (item) { return item.id && /lgbt/i.test(item.name || ''); }).slice(0, 12).map(function (item) { return item.id; }).join('|');
                    if (keywordIds) showBrowse(false); else showBrowseError('Не удалось найти метки ЛГБТ в TMDB.');
                }, function () { loading = false; if (!destroyed) showBrowseError('Не удалось загрузить метки ЛГБТ.'); });
                return;
            }
            loading = true;
            var path = page === 'search' ? 'search/multi' : object.cinema_path || 'discover/' + browseType;
            var params = { page: browsePage };
            if (page === 'search') params.query = encodeURIComponent(query);
            var selectedGenre = filterGenre(browseType), baseGenre = object.cinema_genre ? String(object.cinema_genre) : '';
            if (baseGenre || selectedGenre) params.genres = [baseGenre, selectedGenre].filter(function (value, index, list) { return value && list.indexOf(value) === index; }).join(',');
            if (keywordIds) params.keywords = keywordIds;
            params.filter = {};
            filterParams(params, browseType);
            if (object.cinema_mixed) { loadMixed(); return; }
            browseRequest(path, params, function (data) { renderBrowse(data, ''); }, function () { loading = false; if (!destroyed) showBrowseError('Не удалось загрузить каталог. Проверьте соединение и настройки TMDB.'); });
        }
        function loadMixed() {
            var types = ['movie', 'tv'].filter(function (type) { return browsePage <= mixedTotals[type] && (object.cinema_theme || object['cinema_genre_' + type]) && (!filter.genre.length || filterGenre(type)); });
            var pending = types.length, found = {}, failures = [];
            if (!pending) { renderBrowse({ results: [], total_pages: browsePage }, ''); return; }
            types.forEach(function (type) {
                var params = { page: browsePage, filter: {} };
                if (keywordIds) params.keywords = keywordIds;
                var existingGenre = keywordIds ? '' : String(object['cinema_genre_' + type] || ''), additionalGenre = filterGenre(type);
                if (existingGenre || additionalGenre) params.genres = [existingGenre, additionalGenre].filter(function (value, index, list) { return value && list.indexOf(value) === index; }).join(',');
                filterParams(params, type);
                function complete(data) {
                    if (data) {
                        mixedTotals[type] = Math.min(Number(data.total_pages) || 1, 500);
                        found[type] = (data.results || []).filter(function (card) { return !!card; }).map(function (card) { card.media_type = type; return card; });
                    } else { failures.push(type); found[type] = []; mixedTotals[type] = Math.max(0, browsePage - 1); }
                    pending--;
                    if (!pending) {
                        if (failures.length === types.length) { loading = false; showBrowseError('Не удалось загрузить фильмы и сериалы. Проверьте соединение.'); return; }
                        var a = found.movie || [], b = found.tv || [], combined = [], i;
                        for (i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) combined.push(a[i]); if (b[i]) combined.push(b[i]); }
                        if (filter.sort === 'date') combined.sort(function (x, y) { return String(y.release_date || y.first_air_date || '').localeCompare(String(x.release_date || x.first_air_date || '')); });
                        else if (filter.sort === 'old') combined.sort(function (x, y) { return String(x.release_date || x.first_air_date || '9999').localeCompare(String(y.release_date || y.first_air_date || '9999')); });
                        else if (filter.sort === 'name') combined.sort(function (x, y) { return String(x.title || x.name || '').localeCompare(String(y.title || y.name || '')); });
                        else if (filter.sort === 'vote_average.desc') combined.sort(function (x, y) { return (Number(y.vote_average) || 0) - (Number(x.vote_average) || 0); });
                        var total = Math.max(object.cinema_theme || object.cinema_genre_movie ? mixedTotals.movie : 0, object.cinema_theme || object.cinema_genre_tv ? mixedTotals.tv : 0);
                        renderBrowse({ results: combined, total_pages: total }, failures.length ? 'Часть подборки не загрузилась. Попробуйте обновить страницу.' : '');
                    }
                }
                browseRequest('discover/' + type, params, complete, function () { complete(null); });
            });
        }
        function renderBrowse(data, warning) {
                loading = false;
                if (destroyed) return;
                content.find('.lc-grid-more').remove();
                var cards = (data.results || []).filter(function (card) { return card && card.id && (card.title || card.name) && card.media_type !== 'person'; });
                if (!cards.length && browsePage === 1) content.append('<div class="lc-message">Ничего не найдено. Попробуйте изменить фильтры.</div>');
                var previousFocus = browseMoreFocus, firstNewRow = navigationRows.length;
                addGrid(cards, browseType);
                if (browsePage > 1 && previousFocus && last === previousFocus && navigationRows[firstNewRow] && navigationRows[firstNewRow][0]) last = navigationRows[firstNewRow][0];
                browseMoreFocus = null;
                if (warning) {
                    var retry = $('<div class="lc-message">' + safe(warning) + '<br><span class="lc-retry selector">Обновить подборку</span></div>');
                    var retryItem = retry.find('.lc-retry'), retryRow = navigationRows.length;
                    navigationRows.push([retryItem]);
                    retryItem.on('hover:focus', function () { rowIndex = retryRow; columnIndex = 0; focus(retryItem); });
                    retryItem.on('hover:enter', function () { showBrowse(true); });
                    content.append(retry);
                }
                browseTotal = Math.min(Number(data.total_pages) || 1, 500);
                if (browsePage < browseTotal) {
                    var more = $('<div class="lc-grid-more"><span class="lc-retry selector">Показать ещё</span></div>');
                    var item = more.find('.lc-retry');
                    var rowNumber = navigationRows.length;
                    navigationRows.push([item]);
                    item.on('hover:focus', function () { rowIndex = rowNumber; columnIndex = 0; focus(item); });
                    item.on('hover:enter', function () { if (loading) return; navigationRows.pop(); var previous = navigationRows[navigationRows.length - 1]; last = previous && previous[previous.length - 1]; browseMoreFocus = last; browsePage++; showBrowse(false); });
                    content.append(more);
                }
                if (self.activity && self.activity.loader) self.activity.loader(false);
                if (self.activity && self.activity.toggle && ownsActive()) self.activity.toggle();
        }
        function showBrowseError(message) {
            content.append('<div class="lc-message">' + safe(message) + '<br><span class="lc-retry selector">Повторить</span></div>');
            var item = content.find('.lc-retry');
            var rowNumber = navigationRows.length;
            navigationRows.push([item]);
            item.on('hover:focus', function () { rowIndex = rowNumber; columnIndex = 0; focus(item); });
            item.on('hover:enter', function () { showBrowse(true); });
            if (self.activity && self.activity.loader) self.activity.loader(false);
            if (self.activity && self.activity.toggle && ownsActive()) self.activity.toggle();
        }

        var homeWait, homeWaitTimer;
        function hideHomeWait() {
            clearTimeout(homeWaitTimer);
            if (homeWait) { homeWait.remove(); homeWait = null; }
        }
        function showHomeWait() {
            clearTimeout(homeWaitTimer);
            homeWaitTimer = setTimeout(function () {
                if (!loading || destroyed || paused || !ownsActive() || homeWait) return;
                homeWait = $('<div class="lc-home-wait" role="status"><span class="lc-home-wait__panel">Загружаем главную…</span></div>');
                $('body').append(homeWait);
            }, 250);
        }

        var homeStartedAt, homeDuration, cacheHits = 0, catalogueCalls = 0;
        function finish() {
            hideHomeWait();
            loading = false;
            homeLoadedAt = Date.now();
            homeDuration = homeLoadedAt - homeStartedAt;
            if (!rowCount && !failedRows) {
                content.append('<div class="lc-message">Нет включённых подборок. Их можно добавить в меню ☰ → Основные → Вкладки и подборки.</div>');
                html.find('.lc-description').text('Выберите подборки в настройках Cinema.');
            } else if (!rowCount) {
                homeNavigationDirty = true;
                content.append('<div class="lc-message">Не удалось загрузить каталог. Проверьте соединение и настройки источника TMDB.<br><div class="lc-retry selector">Повторить</div></div>');
                html.find('.lc-description').text('Каталог пока недоступен.');
                html.find('.lc-retry').on('hover:focus', function () { rowIndex = navigationRows.length; markFocus($(this)); scroll.update(wideHome() ? html : last, false); }).on('hover:enter', load);
            } else if (failedRows) {
                homeNavigationDirty = true;
                content.append('<div class="lc-message">Некоторые подборки пока недоступны. <span class="lc-retry selector">Обновить</span></div>');
                html.find('.lc-retry').on('hover:focus', function () { rowIndex = navigationRows.length; markFocus($(this)); scroll.update(wideHome() ? html : last, false); }).on('hover:enter', load);
            }
            if (self.activity && self.activity.loader) self.activity.loader(false);
            if (!editorClose && self.activity && self.activity.toggle && (!Lampa.Activity.active || ownsActive())) self.activity.toggle();
        }

        function seriesProgress(history, index) {
            var state = watchState(), completed = creditsCompleted(), minimum = minimumWatch();
            var groups = {__first:[], __episodes:[]};
            history.forEach(function (card) {
                if (!card || kind(card, 'movie') !== 'tv') return;
                var info = continueDetails(card, index);
                if (!info.episode) return;
                var w = watchInfo(card, info, state, completed);
                if (!w) return;
                if (!w.next) {
                    if (+w.season === 1 && w.time >= minimum) groups.__first.push(card);
                    return;
                }
                var link = Lampa.Timeline.link(card, 0, 0), cached = link && showCache[link.card];
                var next = link && state[link.card] && state[link.card].next;
                var last = (cached && cached.data || card).last_episode_to_air;
                if ((next && +next.season === +w.season && +next.episode === +w.episode) ||
                    (last && (+last.season_number > +w.season || (+last.season_number === +w.season && +last.episode_number >= +w.episode)))) {
                    groups.__episodes.push(card);
                }
            });
            return groups;
        }
        var renderedProfile;
        function homePosition() {
            var row = navigationRows[rowIndex];
            if (!row || !row.rowPath || !last || row[columnIndex] !== last || renderedProfile !== watchKey()) return null;
            var strip = row.section.find('.lc-strip')[0];
            return {path:row.rowPath, key:last.cinemaKey, column:columnIndex, profile:renderedProfile, left:strip && strip.scrollLeft};
        }
        function restoreHomePosition(position) {
            if (!position || position.profile !== watchKey() || last) return;
            navigationRows.some(function (row, index) {
                if (row.rowPath !== position.path || !row.length) return false;
                var column = Math.min(position.column, row.length - 1);
                if (position.key) {
                    row.some(function (item, i) {
                        if (item.cinemaKey !== position.key) return false;
                        column = i;
                        return true;
                    });
                    // A removed movie must not leave the cursor on the "more" button.
                    if (column && !row[column].cinemaKey) column--;
                }
                loadPosters(row);
                rowIndex = index;
                columnIndex = column;
                last = row[column];
                positionHome(last);
                if (position.left && column === position.column && last.cinemaKey === position.key) {
                    row.section.find('.lc-strip')[0].scrollLeft = position.left;
                }
                return true;
            });
        }
        function load() {
            if (loading) return;
            var position = homePosition();
            renderedProfile = watchKey();
            renderedRevision = externalRevision;
            loading = true;
            runId++;
            recommendRun++;
            cancelCardPreview(); alignedStrip = null;
            logoPending = {};
            clearTimeout(warmTimer);
            warmImage = null;
            stopPosterObserver();
            cancelFrame(windowFrame); windowFrame = 0;
            clearTimeout(episodeRefreshTimer); episodeRefreshTimer = null;
            clearPosters();
            cancelArt();
            queuedPosters = false;
            homeStartedAt = Date.now();
            cacheHits = catalogueCalls = 0;
            var scope = setting('lc_cache') ? catalogueContext() : '', generation = cacheGeneration;
            progressSlots = [];
            var run = runId;
            var homeItems = ordered([{ title: 'Продолжить просмотр', path: '__continue' }].concat(ROWS), 'rows', rowId).filter(function (row) { return visibleIn('rows', rowId(row)); });
            var homeRows = homeItems.filter(function (row) { return row.path !== '__continue' && row.path !== '__mood'; });
            var hidden = recommendationFeedback().hidden, moodArt = {}, reasonRow, recommendationWait = [];
            function favorites(name) {
                try { return (Lampa.Favorite && Lampa.Favorite.get && Lampa.Favorite.get({type:name}) || []).filter(Boolean); }
                catch (ignore) { return []; }
            }
            var seriesRows, history = setting('lc_recommend_personal') ? favorites('history') : [], watchedIds = {}, homeIndex = history.length ? continueTimelineIndex() : null;
            history.forEach(function (card) { watchedIds[recommendationKey(card)] = true; });
            function moodPictures() {
                if (!html[0] || !html[0].querySelectorAll) return;
                var tiles = html[0].querySelectorAll('[data-mood]');
                for (var k = 0; k < tiles.length; k++) {
                    var path = moodArt[tiles[k].getAttribute('data-mood')];
                    if (path && !tiles[k].querySelector('img')) {
                        var img = document.createElement('img');
                        img.alt = ''; img.loading = 'lazy'; img.src = image(path, 'w500');
                        tiles[k].insertBefore(img, tiles[k].firstChild);
                    }
                }
            }
            function localResults(row, complete) {
                var path = row.path;
                function done(cards) { complete({ results: cards }); }
                if (path === '__later') {
                    if (!setting('lc_recommend_personal')) return done([]);
                    var unique = {};
                    done(favorites('wath').concat(favorites('book')).filter(function (card) {
                        var key = recommendationKey(card);
                        if (watchedIds[key] || unique[key]) return false;
                        unique[key] = true; return true;
                    }));
                } else if (path === '__first' || path === '__episodes') {
                    if (!setting('lc_recommend_personal') || !Lampa.Timeline) return done([]);
                    if (!seriesRows) seriesRows = seriesProgress(history, homeIndex);
                    done(seriesRows[path]);
                } else if (path === '__because') {
                    if (!setting('lc_recommend_personal') || !history.length) return done([]);
                    if (!homeRows.some(function (r) { return r.path === '__recommend'; })) {
                        var seed = history.filter(function (card) { return /^\d+$/.test(card.id) && /^(tmdb|cub)$/.test(card.source || 'tmdb') && hidden.indexOf(recommendationKey(card)) < 0; })[0];
                        if (!seed) return done([]);
                        return Lampa.Api.sources.tmdb.get(kind(seed, 'movie') + '/' + seed.id + '/recommendations', {page:1}, function (data) {
                            complete({ title:'Потому что вы смотрели «' + (seed.title || seed.name) + '»', results:data.results || [] });
                        }, function () { done([]); });
                    }
                    if (reasonRow) complete(reasonRow);
                    else recommendationWait.push(complete);
                } else return false;
                return true;
            }
            var pending = homeRows.length;
            var results = [];
            showHomeWait();
            if (self.activity && self.activity.loader) self.activity.loader(true);
            rowCount = 0;
            failedRows = 0;
            current = null;
            last = false;
            featured = [];
            homeSeen = {};
            featuredIndex = 0;
            navigationRows = [];
            homeNavigationDirty = true;
            rowIndex = -1;
            positionHome();
            columnIndex = 0;
            content.empty();
            function renderHome() {
                var start = measureStart();
                observePosters();
                var tastes = tasteIndex();
                for (var i = 0; i < homeItems.length; i++) {
                    var item = homeItems[i], index = homeRows.indexOf(item);
                    if (item.path === '__continue' || item.path === '__first' || item.path === '__episodes') {
                        progressSlots.push({ item: item, index: navigationRows.length });
                    }
                    if (item.path === '__continue') { addContinue(homeIndex); continue; }
                    if (item.path === '__mood') { addMood(); moodPictures(); continue; }
                    var result = results[index];
                    if ((!result || !result.results) && item.path !== '__recommend') failedRows++;
                    if (!personalizedFeatured && item.path === 'movie/popular' && result && result.results) {
                        featured = result.results.filter(function (card) { return card && card.id && card.backdrop_path && hidden.indexOf(recommendationKey(card)) < 0; }).slice(0, 5);
                        if (featured.length) showFeatured(0);
                    }
                    var entries = result && result.results ? result.results : [];
                    entries = entries.filter(function (card) {
                        return card && hidden.indexOf(recommendationKey(card)) < 0 && (!(item.discover || item.path === '__because') || !watchedIds[recommendationKey(card)]);
                    });
                    if (item.ranked) entries = entries.slice(0, 10);
                    if (item.masterpieces) entries = entries.filter(function (card) { return Number(card.vote_average) >= 8.5 && Number(card.vote_count) >= 200; });
                    addRow(result && result.title || item.title, entries, item.type, { wide: item.wide || item.masterpieces, ranked: item.ranked, upcoming: item.upcoming,
                        tastes: tastes, rowPath: item.path, personalRow: item.path.indexOf('__') === 0 && item.path !== '__recommend', row: item.path.indexOf('__') === 0 ? null : item });
                }
                restoreHomePosition(position);
                measureEnd('Главная',start);
                queueWindow();
                homeNavigationDirty = true;
                finish();
            }
            if (!pending) { renderHome(); return; }

            function loadRow(row, index) {
                var settled = false;
                function complete(data) {
                    if (settled || destroyed || run !== runId) return;
                    settled = true;
                    clearTimeout(timer);
                    results[index] = data;
                    pending--;
                    if (!pending) renderHome();
                }
                // Recommendation jobs own their deadline, including dependent rows.
                var shared = row.path === '__recommend' || (row.path === '__because' && homeRows.some(function (r) { return r.path === '__recommend'; }));
                var timer = shared ? null : setTimeout(function () { complete(null); }, 12000);
                try {
                    if (row.path === '__recommend') {
                        loadRecommendations(function (cards, reason, failures) {
                            if (destroyed || run !== runId) return;
                            if (failures) failedRows++;
                            reasonRow = reason || { results: [] };
                            complete({ results: cards });
                            recommendationWait.forEach(function (resolve) { resolve(reasonRow); });
                        });
                        return;
                    }
                    if (!row.discover && localResults(row, complete) !== false) return;
                    var parameters = { page: 1 };
                    if (row.masterpieces) parameters.filter = { 'vote_average.gte': '8.5', 'vote_count.gte': '200', sort_by: 'vote_average.desc' };
                    if (row.discover) parameters.filter = row.discover;
                    var slot = catalogueSlot(row.path);
                    var cached = scope && readCatalogue(slot, scope);
                    var render = function (data) {
                        if (settled || run !== runId || destroyed) return;
                        (data && data.results || []).forEach(function (card) {
                            if (!card || !card.backdrop_path || !Array.isArray(card.genre_ids)) return;
                            card.genre_ids.some(function (id) {
                                if (moodArt[id] || [35,12,10749,53,878,18].indexOf(id) < 0) return false;
                                moodArt[id] = card.backdrop_path; return true;
                            });
                        });
                        complete(data);
                    };
                    if (cached) { cacheHits++; render(cached); return; }
                    catalogueCalls++;
                    Lampa.Api.sources.tmdb.get(row.discover ? 'discover/movie' : row.path, parameters, function (data) {
                        if (settled || run !== runId || destroyed) return;
                        if (!data || !Array.isArray(data.results)) { complete(null); return; }
                        if (scope && generation === cacheGeneration) saveCatalogue(slot, scope, data);
                        render(data);
                    }, function () { complete(null); });
                } catch (error) {
                    if (settled) throw error;
                    if (row.path === '__recommend') {
                        failedRows++;
                        reasonRow = { results: [] };
                        recommendationWait.forEach(function (resolve) { resolve(reasonRow); });
                    }
                    complete(null);
                }
            }
            homeRows.forEach(loadRow);
        }

        heroKeys.forEach(function (key, index) {
            key.on('hover:focus', function () {
                var returning = rowIndex >= 0;
                rowIndex = -1; heroIndex = index; markFocus(key);
                html.find('.lc-nav').removeClass('has-indicator');
                html.find('.lc-nav__indicator').css('opacity', 0);
                if (returning || !current) showFeatured(featuredIndex);
                scroll.update(html, false);
                scheduleTrailer();
            });
        });
        button.on('hover:enter', heroSources);
        heroKeys[1].on('hover:enter', function () { openSelection(current, currentType); });
        heroKeys[2].on('hover:enter', function () {
            toggleWatchlist(current);
        });

