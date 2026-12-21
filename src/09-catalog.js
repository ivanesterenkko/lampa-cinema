        function gridCard(card,type,tastes) {
            var poster = image(card.poster_path || card.poster || card.img, 'w342');
            var titleText = card.title || card.name;
            var date = card.release_date || card.first_air_date || '';
            return $('<div class="lc-card selector"><div class="lc-poster">' + (poster ? '<img loading="lazy" decoding="async" src="' + safe(poster) + '" alt="">' : '') + kindBadge(card, type) + ratingBadge(card) + tasteBadge(card, tastes) + '</div><div class="lc-card__title">' + safe(titleText) + '</div><div class="lc-card__meta">' + safe(String(date).slice(0, 4)) + '</div>' + (card._lc_reason ? '<div class="lc-rec-reason">' + safe(card._lc_reason) + '</div>' : '') + '</div>');
        }
        function addGrid(cards, type, target, onOpen, columns, onLong, onPick, tastes) {
            var start = measureStart();
            var grid = $('<div class="lc-grid"></div>');
            var row;
            var width = window.innerWidth;
            if (width && width <= 600) columns = 2;
            else if (!columns) columns = width && width <= 800 ? 3 : 5;
            // Keep the visual grid and remote-control rows in sync.
            grid.css('grid-template-columns', 'repeat(' + columns + ',minmax(0,1fr))');
            cards.forEach(function (card, index) {
                if (!card || !card.id || !(card.title || card.name) || card.media_type === 'person') return;
                if (!tastes) tastes = tasteIndex();
                if (!row || row.length >= columns) { row = []; navigationRows.push(row); }
                var rowNumber = navigationRows.length - 1;
                var column = row.length;
                var item = gridCard(card,type,tastes);
                row.push(item);
                item.on('hover:focus', function () { rowIndex = rowNumber; columnIndex = column; focus(item); });
                item.on('hover:enter', function () { if (onOpen) onOpen(); if (onPick) onPick(card, item); else openSelection(card, type); });
                if (!onLong && !onPick) bindQuick(item, card, type);
                if (onLong) {
                    item.on('hover:long', function () { onLong(card); });
                    item.on('contextmenu', function (event) { event.preventDefault(); onLong(card); });
                }
                grid.append(item);
            });
            (target || content).append(grid);
            measureEnd(page === 'search' ? 'Поиск' : 'Каталог',start);
        }
        function showCategories() {
            content.empty(); navigationRows = []; last = false;
            var columns = Number(layout().category_columns) || 6;
            if ([3, 4, 5, 6].indexOf(columns) < 0) columns = 6;
            if (window.innerWidth && window.innerWidth <= 480) columns = 2;
            else if (window.innerWidth && window.innerWidth <= 800) columns = 3;
            var count = 0;
            content.append('<div class="lc-page-title">Категории</div><div class="lc-subtitle">Фильмы и сериалы по жанрам и темам</div>');
            var grid = $('<div class="lc-grid lc-category-grid lc-cols-' + columns + '"></div>');
            var row;
            ordered(GENRES, 'genres', genreId).forEach(function (genre) {
                if (!visibleIn('genres', genreId(genre))) return;
                if (!row || row.length >= columns) { row = []; navigationRows.push(row); }
                var rowNumber = navigationRows.length - 1;
                var column = row.length;
                var art = CATEGORY_ART[genre.title], longTitle = genre.title.length >= 13;
                var item = $('<div class="lc-choice selector' + (longTitle ? ' lc-choice--long' : '') + '" style="--lc-category-color:' + art[0] + '"><span class="lc-choice__icon"><svg viewBox="0 0 24 24" aria-hidden="true">' + art[1] + '</svg></span><span class="lc-choice__label">' + safe(genre.title) + '</span></div>');
                row.push(item);
                count++;
                item.on('hover:focus', function () { rowIndex = rowNumber; columnIndex = column; focus(item); });
                item.on('hover:enter', function () {
                    Lampa.Activity.push({ component: ID, title: genre.title, cinema_page: 'browse', cinema_mixed: true, cinema_genre_movie: genre.movie || '', cinema_genre_tv: genre.tv || '', cinema_theme: genre.theme || '', page: 1 });
                });
                grid.append(item);
            });
            content.append(grid);
            if (!count) content.append('<div class="lc-message">Все категории скрыты. Их можно вернуть в настройках Cinema.</div>');
            if (self.activity && self.activity.toggle && ownsActive()) self.activity.toggle();
        }
        function toggleTaste(card, item) {
            var liked = updateTaste(card);
            card._lc_reason = liked ? '✓ Нравится' : 'Нажмите OK, если нравится';
            if (item) item.find('.lc-rec-reason').text(card._lc_reason);
            if (item) item.find('.lc-taste-badge').toggleClass('is-selected', liked).attr('aria-label', liked ? 'Нравится' : 'Не отмечено как понравившееся');
            if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show(liked ? 'Добавлено в «Нравится»' : 'Убрано из «Нравится»');
        }
        function recommendationSettings() {
            var enabled = setting('lc_recommend_personal');
            Lampa.Select.show({ title: 'Рекомендации', items: [
                { title: 'Учитывать историю и списки: ' + (enabled ? 'вкл.' : 'выкл.'), action: 'personal' },
                { title: 'Сбросить скрытые рекомендации', action: 'reset' }
            ], onSelect: function (item) {
                Lampa.Controller.toggle('content');
                if (item.action === 'personal') { Lampa.Storage.set('lc_recommend_personal', !enabled); changedTaste(); showTaste(); }
                else Lampa.Select.show({ title: 'Сбросить скрытые рекомендации?', items: [{ title: 'Сбросить', value: true }, { title: 'Отмена', value: false }], onSelect: function (choice) { Lampa.Controller.toggle('content'); if (choice.value) { var feedback = recommendationFeedback(); feedback.hidden = []; Lampa.Storage.set('lc_recommend_feedback', feedback); changedTaste(); showTaste(); } }, onBack: function () { Lampa.Controller.toggle('content'); } });
            }, onBack: function () { Lampa.Controller.toggle('content'); } });
        }
        function showTaste() {
            var token = ++recommendRun, feedback = recommendationFeedback(), selected = {};
            content.empty().addClass('lc-recommendations'); navigationRows = []; last = false;
            content.append('<div class="lc-page-title">Настроить рекомендации</div><div class="lc-subtitle">Нажмите OK, чтобы поставить или снять отметку «Нравится». Для подбора Cinema учитывает историю и списки Lampa и передаёт в TMDB идентификаторы выбранных фильмов и сериалов.</div>');
            addControls([{ title: 'Найти фильм или сериал', action: function () { Lampa.Activity.push({ component: ID, title: 'Выбрать интересы', cinema_page: 'search', cinema_taste: true, page: 1 }); } }, { title: 'Настройки данных', action: recommendationSettings }]);
            var area = $('<div class="lc-rec-results"><div class="lc-subtitle">Загружаем фильмы и сериалы…</div></div>'); content.append(area);
            var cards = likedCards().slice(), pending = 2, failures = 0;
            function complete(type, data) {
                if (destroyed || token !== recommendRun) return;
                if (!data || !Array.isArray(data.results)) failures++;
                else data.results.forEach(function (card) { if (card && card.id && (card.title || card.name) && card.poster_path) { card.media_type = type; cards.push(card); } });
                if (--pending) return;
                area.empty();
                likedCards().forEach(function (card) { selected[recommendationKey(card)] = true; });
                var unique = {}, visible = [];
                cards.forEach(function (card) {
                    var key = recommendationKey(card), existing = unique[key];
                    if (existing) { if (!existing.poster_path && card.poster_path) existing.poster_path = card.poster_path; if (!existing.backdrop_path && card.backdrop_path) existing.backdrop_path = card.backdrop_path; return; }
                    unique[key] = card; card._lc_reason = selected[key] ? '✓ Нравится' : 'Нажмите OK, если нравится'; visible.push(card);
                });
                if (visible.length) addGrid(visible, 'movie', area, null, null, null, toggleTaste, selected);
                else area.append('<div class="lc-message">' + (failures ? 'Не удалось загрузить подборку. Попробуйте поиск.' : 'Найдите фильм или сериал, чтобы отметить его.') + '</div>');
                if (self.activity && self.activity.loader) self.activity.loader(false);
                if (self.activity && self.activity.toggle && ownsActive()) self.activity.toggle();
            }
            ['movie', 'tv'].forEach(function (type) {
                var done = false, timer = setTimeout(function () { finish(null); }, 12000);
                function finish(data) { if (done) return; done = true; clearTimeout(timer); complete(type, data); }
                try { Lampa.Api.sources.tmdb.get(type + '/popular', { page: 1 }, finish, function () { finish(null); }); } catch (ignore) { finish(null); }
            });
        }
        function loadRecommendations(callback) {
            var run = ++recommendRun, personalized = setting('lc_recommend_personal');
            var feedback = recommendationFeedback(), seen = {}, seedMap = {}, seeds = [];
            function eligible(card) { return card && /^\d+$/.test(String(card.id || '')) && (!card.source || card.source === 'tmdb' || card.source === 'cub') && (card.title || card.name); }
            function collect(cards, weight, description) {
                if (!Array.isArray(cards)) return;
                cards.slice(0, 100).forEach(function (card, index) {
                    if (!eligible(card)) return;
                    var type = kind(card, 'movie'), id = type + ':' + String(card.id);
                    seen[id] = true;
                    if (feedback.hidden.indexOf(id) >= 0) return;
                    var adjusted = weight - Math.min(index, 50) * .012;
                    if (!seedMap[id] || seedMap[id].weight < adjusted) seedMap[id] = { card: card, type: type, weight: adjusted, description: description };
                });
            }
            if (personalized) {
                collect(likedCards(), 7, 'Нравится');
                if (Lampa.Favorite && Lampa.Favorite.get) {
                    try { collect(Lampa.Favorite.get({ type: 'like' }), 6, 'Нравится'); } catch (ignore) {}
                    try { collect(Lampa.Favorite.get({ type: 'book' }), 4, 'В избранном'); } catch (ignore) {}
                    try { collect(Lampa.Favorite.get({ type: 'history' }), 2, 'Вы смотрели'); } catch (ignore) {}
                }
                Object.keys(seedMap).forEach(function (id) { seeds.push(seedMap[id]); });
                seeds.sort(function (a, b) { return b.weight - a.weight; });
                var watched = seeds.filter(function (seed) { return seed.description === 'Вы смотрели'; });
                var marked = seeds.filter(function (seed) { return seed.description !== 'Вы смотрели'; });
                seeds = marked.length && watched.length ? marked.slice(0, 2).concat(watched.slice(0, 2)) : seeds.slice(0, 4);
            }
            feedback.hidden.forEach(function (id) { if (typeof id === 'string') seen[id] = true; });
            var interests = {};
            Object.keys(seedMap).forEach(function (key) {
                var seed = seedMap[key], genres = seed.card.genre_ids;
                if (Array.isArray(genres)) genres.forEach(function (id) {
                    if (/^\d+$/.test(id)) interests[id] = (interests[id] || 0) + seed.weight;
                });
            });
            function runJobs(jobs) {
                var watchedSeed = jobs.filter(function (job) { return job.description === 'Вы смотрели'; })[0], related = [];
                var pending = jobs.length, failures = 0, pool = {};
                jobs.forEach(function (job) {
                    var settled = false, timer = setTimeout(function () { complete(null); }, 12000);
                    function complete(data) {
                        if (settled || destroyed || run !== recommendRun) return;
                        settled = true; clearTimeout(timer);
                        if (!data || !Array.isArray(data.results)) failures++;
                        else data.results.slice(0, 20).forEach(function (card, index) {
                            if (!card || !/^\d+$/.test(String(card.id || '')) || !(card.title || card.name) || !(card.poster_path || card.poster || card.img)) return;
                            card.media_type = job.type; card.source = 'tmdb';
                            var key = recommendationKey(card);
                            if (seen[key]) return;
                            if (job === watchedSeed) related.push(card);
                            var score = job.weight * (1 - index / 30) + Math.min(Number(card.vote_average) || 0, 10) * .03;
                            if (Array.isArray(card.genre_ids)) {
                                var affinity = 0;
                                card.genre_ids.forEach(function (id) { affinity = Math.max(affinity, interests[id] || 0); });
                                score += Math.min(affinity / 50, 0.6);
                            }
                            if (!pool[key]) pool[key] = { card: card, score: 0, reasonScore: -1, reason: '' };
                            pool[key].score += score;
                            if (score > pool[key].reasonScore) {
                                pool[key].reasonScore = score;
                                pool[key].reason = job.description + ': «' + (job.card.title || job.card.name) + '»';
                            }
                        });
                        pending--;
                        if (pending) return;
                        if (destroyed || run !== recommendRun) return;
                        var ranked = Object.keys(pool).map(function (key) { return pool[key]; }).sort(function (a, b) { return b.score - a.score; }).slice(0, 30);
                        var cards = ranked.filter(function (entry) { return !!entry.card.backdrop_path; }).slice(0, 5).map(function (entry) { entry.card._lc_reason = entry.reason; return entry.card; });
                        if (cards.length) { personalizedFeatured = true; featured = cards; featuredIndex = 0; if (rowIndex < 0) showFeatured(0); }
                        if (callback) callback(ranked.map(function (entry) { entry.card._lc_reason = entry.reason; return entry.card; }), watchedSeed && {title:'Потому что вы смотрели «' + (watchedSeed.card.title || watchedSeed.card.name) + '»', results:related}, failures);
                    }
                    try { Lampa.Api.sources.tmdb.get(job.path, { page: 1 }, complete, function () { complete(null); }); }
                    catch (ignore) { complete(null); }
                });
            }
            if (seeds.length) runJobs(seeds.map(function (seed) { seed.path = seed.type + '/' + seed.card.id + '/recommendations'; return seed; }));
            else if (callback) callback([]);
        }

        function openSelection(card, type) {
            if (card && page !== 'guide' && Lampa.Storage && Lampa.Storage.get('lc_guide', false) === true &&
                /^\d+$/.test(String(card.id)) && /^(tmdb|cub)$/.test(card.source || 'tmdb')) openGuide(card, kind(card,type));
            else openCard(card,type);
        }
        function openGuide(card, medium, watch) {
            Lampa.Activity.push({component:ID, cinema_page:'guide', title:card.title || card.name,
                cinema_type:medium, cinema_card:card, cinema_watch:watch || null, page:1});
        }
        var guideSeason = 0, guideData, guideEpisodes;
        function guideReady() {
            if (self.activity && self.activity.loader) self.activity.loader(false);
            if (!paused && ownsActive() && self.activity && self.activity.toggle &&
                (!started || !Lampa.Controller.enabled || Lampa.Controller.enabled().name === 'content')) self.activity.toggle();
        }
        function guideWatch() {
            var card = object.cinema_card;
            if (Lampa.Timeline) {
                var progress = continueDetails(card, continueTimelineIndex());
                if (progress.time || progress.progress || progress.updated) return watchInfo(guideData || card,progress,watchState(),creditsCompleted());
            }
            return object.cinema_watch;
        }
        function showGuide() {
            var card = object.cinema_card, tv = browseType === 'tv';
            if (!card || !/^\d+$/.test(String(card.id))) { guideReady(); return; }
            cancelBrowse();
            content.empty(); navigationRows = []; last = false;
            content.append('<div class="lc-message">Открываем киногид…</div>');
            browseRequest((tv ? 'tv/' : 'movie/') + card.id, {append_to_response:'credits,similar'}, function (data) {
                guideData = data;
                var watch = guideWatch();
                var seasons = (Array.isArray(data.seasons) ? data.seasons : []).filter(function (season) { return season && +season.season_number > 0; });
                guideSeason = seasons.length ? +seasons[0].season_number : 0;
                if (watch && seasons.some(function (s) { return +s.season_number === +watch.season; })) guideSeason = +watch.season;
                data.seasons = seasons;
                drawGuide();
                if (tv && guideSeason) fetchEpisodes();
            }, function () {
                content.empty();
                guideHeader(card, tv, card, null, 'Подробности недоступны. Показаны данные каталога.');
                addControls([{title:'Повторить', action:showGuide}, {title:'Карточка Lampa', action:function () { openCard(card, browseType); }}]);
                last = navigationRows[0][0]; guideReady();
            }, function (data) { return String(data.id) === String(card.id); });
        }
        function fetchEpisodes() {
            cancelBrowse();
            browseRequest('tv/' + guideData.id + '/season/' + guideSeason, {}, function (data) {
                guideEpisodes = data.episodes.filter(function (e) { return e && +e.episode_number > 0; });
                drawGuide();
            }, function () { guideEpisodes = false; drawGuide(); }, function (data) {
                return Array.isArray(data.episodes) && (data.season_number == null || +data.season_number === guideSeason);
            });
        }
        function guideHeader(card, tv, data, watch, message) {
            var art = data.backdrop_path || card.backdrop_path || data.poster_path;
            var year = String(data.release_date || data.first_air_date || '').slice(0,4);
            var meta = [tv ? 'Сериал' : 'Фильм', year, data.runtime ? Number(data.runtime) + ' мин' : '',
                (Array.isArray(data.genres) ? data.genres : []).slice(0,3).map(function (g) { return g && g.name; }).join(' · ')].filter(Boolean);
            var top = $('<div class="lc-guide"><div class="lc-guide-info"><div class="lc-guide-meta">' + safe(meta.join('　·　')) +
                '</div><div class="lc-guide-title">' + safe(data.name || data.title || object.title) + '</div><div class="lc-guide-story">' +
                safe(data.overview || card.overview || '') + '</div><div class="lc-guide-foot">' + ratingBadge(data) +
                safe(message || (watch ? continueCaption(watch) : data.tagline || '')) + '</div></div></div>');
            if (art) top.css('background-image', 'url("' + image(art,'w1280').replace(/["\\\n\r]/g,'') + '")');
            content.append(top);
        }
        function drawGuide() {
            var card = object.cinema_card, tv = browseType === 'tv', data = guideData, watch = guideWatch();
            var oldRow = rowIndex, oldColumn = columnIndex, preserve = !!last;
            content.empty(); navigationRows = []; last = false;
            guideHeader(card, tv, data, watch);
            var actions = [
                {title:watch ? 'Продолжить' : 'Смотреть', action:function () { if (watch) resumeCard(card, watch); else openSources(card,browseType); }},
                {title:'Карточка Lampa', action:function () { openCard(card,browseType); }},
                {title:inWatchlist(card) ? 'Убрать из списка' : 'Буду смотреть', action:function () { toggleWatchlist(card, drawGuide); }}
            ];
            if (tv && guideSeason) actions.unshift({title:'Сезон ' + guideSeason + '  ⌄', action:function () {
                settingDialog('Сезоны', data.seasons.map(function (s) {
                    return {title:s.name || 'Сезон ' + s.season_number, value:+s.season_number, selected:+s.season_number === guideSeason};
                }), function (choice) {
                    if (destroyed || paused) return;
                    guideSeason = choice.value; guideEpisodes = undefined; rowIndex = columnIndex = 0;
                    drawGuide(); fetchEpisodes();
                }, function () {});
            }});
            if (data.overview) actions.push({title:'Описание', action:function () {
                var text = content.find('.lc-guide-story');
                text.toggleClass('is-expanded', !text.hasClass('is-expanded'));
            }});
            addControls(actions);
            if (tv && data.next_episode_to_air && data.next_episode_to_air.air_date) {
                content.append('<div class="lc-subtitle">Следующая серия · ' + safe(String(data.next_episode_to_air.air_date).split('-').reverse().join('.')) + '</div>');
            }
            if (tv && guideSeason) {
                if (guideEpisodes === false) addControls([{title:'Повторить загрузку серий', action:fetchEpisodes}]);
                else if (!guideEpisodes || !guideEpisodes.length) content.append('<div class="lc-message">' + (guideEpisodes ? 'Нет доступных серий' : 'Загружаем серии…') + '</div>');
                else drawEpisodes(card);
            }
            var cast = data.credits && data.credits.cast;
            if (Array.isArray(cast) && cast.length && (!tv || !guideSeason || guideEpisodes !== undefined)) {
                var people = $('<div class="lc-guide-people"></div>');
                var perRow = window.innerWidth <= 800 ? 3 : 6;
                cast.filter(function (p) {return p && p.name && /^\d+$/.test(String(p.id));}).slice(0,6).forEach(function (person,i) {
                    if (i % perRow === 0) navigationRows.push([]);
                    var r = navigationRows.length - 1;
                    var actor = $('<div class="selector">' + (person.profile_path ? '<img loading="lazy" alt="" src="' + safe(image(person.profile_path,'w185')) + '">' : '') +
                        '<strong>' + safe(person.name) + '</strong><small>' + safe(person.character) + '</small></div>');
                    actor.on('hover:focus', function () {rowIndex = r; columnIndex = i % perRow; focus(actor);});
                    actor.on('hover:enter', function () {personPage(person);});
                    navigationRows[r].push(actor); people.append(actor);
                });
                content.append(people);
            }
            if ((!tv || !guideSeason || guideEpisodes !== undefined) && data.similar && Array.isArray(data.similar.results)) addRow('Похожие', data.similar.results, browseType, {wide:true});
            rowIndex = preserve && navigationRows[oldRow] ? oldRow : 0;
            columnIndex = preserve && navigationRows[rowIndex][oldColumn] ? oldColumn : 0;
            last = navigationRows[rowIndex][columnIndex];
            guideReady();
        }
        function drawEpisodes(card) {
            var entries = {}, link = Lampa.Timeline && Lampa.Timeline.link && Lampa.Timeline.link(card,0,0);
            if (link && Lampa.Timeline.filename) {
                var all = Lampa.Storage.get(Lampa.Timeline.filename(), {}) || {};
                Object.keys(all).forEach(function (key) {
                    var v = all[key];
                    if (!v || v.card !== link.card || +v.season !== guideSeason) return;
                    if (!entries[v.episode] || (+entries[v.episode].updated || 0) < (+v.updated || 0)) entries[v.episode] = v;
                });
            }
            var grid = $('<div class="lc-episodes"></div>'), columns = window.innerWidth <= 620 ? 1 : window.innerWidth <= 960 ? 2 : 3;
            grid.css('grid-template-columns','repeat(' + columns + ',minmax(0,1fr))');
            guideEpisodes.forEach(function (ep, index) {
                if (index % columns === 0) navigationRows.push([]);
                var r = navigationRows.length - 1, col = index % columns, n = +ep.episode_number, v = entries[n] || {};
                var percent = reachedEnd(v.time,v.duration,v.percent) ? 100 : Math.min(100,Math.max(0,+v.percent || 0));
                var tile = $('<div class="lc-episode selector"><div class="lc-episode-art">' +
                    (ep.still_path ? '<img loading="lazy" alt="" src="' + safe(image(ep.still_path,'w500')) + '">' : '') +
                    '<span>' + (percent === 100 ? '✓ ' : '') + 'Серия ' + n + (ep.runtime ? ' · ' + Number(ep.runtime) + ' мин' : '') + '</span>' +
                    '<i style="width:' + percent + '%"></i></div><strong>' + safe(ep.name || 'Серия ' + n) + '</strong><p>' + safe(ep.overview || ep.air_date || '') + '</p></div>');
                tile.on('hover:focus', function () { rowIndex = r; columnIndex = col; focus(tile); });
                tile.on('hover:enter', function () {
                    var info = {season:guideSeason,episode:n};
                    var actions = [], original = guideData.original_name || card.original_name || card.original_title;
                    var title = String(original || card.name || card.title || '').trim();
                    var code = 'S' + (guideSeason < 10 ? '0' : '') + guideSeason;
                    if (savedFile(card, info)) actions.push({title:'Продолжить из файла',action:'play'});
                    actions.push({title:'Искать по всему сериалу',action:'all'});
                    if (title) {
                        actions.push({title:'Искать сезон · ' + code,action:'season',query:title + ' ' + code});
                        actions.push({title:'Искать серию · ' + code + 'E' + (n < 10 ? '0' : '') + n,
                            action:'episode',query:title + ' ' + code + 'E' + (n < 10 ? '0' : '') + n});
                    }
                    actions.push({title:'Карточка Lampa',action:'full'});
                    settingDialog('Серия ' + n + ' · ' + (ep.name || ''), actions, function (item) {
                        if (item.action === 'play') resumeCard(card, info);
                        else if (item.action === 'full') openCard(card, 'tv');
                        else openSources(card, 'tv', info, item.query);
                    }, function () {});
                });
                navigationRows[r].push(tile); grid.append(tile);
            });
            content.append(grid);
        }

        function personPage(person) {
            Lampa.Activity.push({ component:ID, cinema_page:'person', cinema_person:person.id, title:person.name, page:1 });
        }
        function showFilmography() {
            cancelBrowse(); content.empty(); navigationRows = []; last = false;
            content.append('<div class="lc-page-title">' + safe(object.title) + '</div>');
            browseRequest('person/' + Number(object.cinema_person) + '/combined_credits', {}, function (data) {
                var seen = {}, cards = [];
                function collect(list) {
                    if (!Array.isArray(list)) return;
                    list.forEach(function (c) {
                        if (!c || !c.id || !/^(movie|tv)$/.test(c.media_type) || !(c.name || c.title) || c.adult) return;
                        var key = recommendationKey(c);
                        if (!seen[key]) { seen[key] = true; cards.push(c); }
                    });
                }
                collect(data.cast);
                collect((Array.isArray(data.crew) ? data.crew : []).filter(function (c) {return c && c.job === 'Director';}));
                cards.sort(function (a,b) { return (+b.popularity || 0) - (+a.popularity || 0); });
                var cursor = 0;
                function more() {
                    var first = navigationRows.length;
                    addGrid(cards.slice(cursor,cursor+30),'movie');
                    cursor += 30;
                    if (cursor < cards.length) {
                        addControls([{title:'Ещё работы', action:function () {
                            content.find('.lc-tools').remove(); navigationRows.pop(); more();
                        }}]);
                    }
                    if (navigationRows[first]) { last = navigationRows[first][0]; rowIndex = first; columnIndex = 0; }
                    guideReady();
                }
                if (!cards.length) content.append('<div class="lc-message">Нет доступных работ</div>');
                more();
            }, function () {
                addControls([{title:'Повторить загрузку',action:showFilmography}]);
                last = navigationRows[0][0]; guideReady();
            }, function (data) { return Array.isArray(data.cast) || Array.isArray(data.crew); });
        }
