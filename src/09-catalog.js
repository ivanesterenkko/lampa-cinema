        function addGrid(cards, type, target, onOpen, columns, onLong, onPick, tastes) {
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
                var poster = image(card.poster_path || card.poster || card.img, 'w342');
                var titleText = card.title || card.name;
                var date = card.release_date || card.first_air_date || '';
                var item = $('<div class="lc-card selector"><div class="lc-poster">' + (poster ? '<img loading="lazy" src="' + safe(poster) + '" alt="">' : '') + kindBadge(card, type) + ratingBadge(card) + tasteBadge(card, tastes) + '</div><div class="lc-card__title">' + safe(titleText) + '</div><div class="lc-card__meta">' + safe(String(date).slice(0, 4)) + '</div>' + (card._lc_reason ? '<div class="lc-rec-reason">' + safe(card._lc_reason) + '</div>' : '') + '</div>');
                row.push(item);
                item.on('hover:focus', function () { rowIndex = rowNumber; columnIndex = column; focus(item); });
                item.on('hover:enter', function () { if (onOpen) onOpen(); if (onPick) onPick(card, item); else openCard(card, type); });
                if (!onLong && !onPick) bindQuick(item, card, type);
                if (onLong) {
                    item.on('hover:long', function () { onLong(card); });
                    item.on('contextmenu', function (event) { event.preventDefault(); onLong(card); });
                }
                grid.append(item);
            });
            (target || content).append(grid);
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
