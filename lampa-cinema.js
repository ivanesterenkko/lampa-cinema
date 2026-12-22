(function () {
    'use strict';

    var ID = 'lampa_cinema_home';
    var VERSION = '4.25.6';
    var started = false;
    var attempts = 0;
    var GENRES = [
        { title: 'Боевики', movie: 28, tv: 10759 }, { title: 'Приключения', movie: 12, tv: 10759 },
        { title: 'Комедии', movie: 35, tv: 35 }, { title: 'Драмы', movie: 18, tv: 18 },
        { title: 'Детективы', movie: 9648, tv: 9648 }, { title: 'Криминал', movie: 80, tv: 80 },
        { title: 'Фантастика', movie: 878, tv: 10765 }, { title: 'Фэнтези', movie: 14, tv: 10765 },
        { title: 'Ужасы', movie: 27 }, { title: 'Триллеры', movie: 53 },
        { title: 'Мелодрамы', movie: 10749 }, { title: 'Семейные', movie: 10751, tv: 10751 },
        { title: 'Мультфильмы', movie: 16, tv: 16 }, { title: 'Документальные', movie: 99, tv: 99 },
        { title: 'Исторические', movie: 36 }, { title: 'Военные', movie: 10752, tv: 10768 },
        { title: 'ЛГБТ', theme: 'lgbt' }
    ];
    var CATEGORY_ART = {
        'Боевики': ['173,99,91', '<path d="M13 2 4 14h7l-1 8 10-13h-7z"/>'],
        'Приключения': ['132,153,107', '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'],
        'Комедии': ['191,157,92', '<circle cx="12" cy="12" r="9"/><path d="M8 14c1.2 2.5 6.8 2.5 8 0M8.5 9h.01M15.5 9h.01"/>'],
        'Драмы': ['156,111,137', '<path d="M4 5c2.5 1 5.5 1 8 0 0 7-1 12-4 13-3-1-4-6-4-13zm8 1c2.5 1 5 1 8 0 0 7-1 12-4 13-2-.7-3-2.5-3.5-5"/><path d="M6 9h1m2 0h1m4 1h1m2 0h1M6.5 14c1-.7 2-.7 3 0"/>'],
        'Детективы': ['105,146,153', '<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5"/>'],
        'Криминал': ['122,130,155', '<path d="M5 8h14v11H5zM9 8V5h6v3M5 12h14M11 12v2h2v-2"/>'],
        'Фантастика': ['102,135,187', '<path d="M12 3c3 2 5 5 5 9l-5 5-5-5c0-4 2-7 5-9zM7 12l-3 3v3l4-1m9-5 3 3v3l-4-1M10 19l2 2 2-2"/><circle cx="12" cy="9" r="1"/>'],
        'Фэнтези': ['145,115,176', '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7zM18 16v4m-2-2h4"/>'],
        'Ужасы': ['151,101,110', '<path d="M5 20V10a7 7 0 0 1 14 0v10l-3-2-4 2-4-2zM9 11h.01M15 11h.01"/>'],
        'Триллеры': ['136,119,145', '<path d="M12 3 3 20h18zM12 9v5m0 3h.01"/>'],
        'Мелодрамы': ['188,117,131', '<path d="M12 20 4.5 13C.5 8.8 6 3.2 10 7l2 2 2-2c4-3.8 9.5 1.8 5.5 6z"/>'],
        'Семейные': ['170,151,108', '<path d="m3 11 9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>'],
        'Мультфильмы': ['111,161,167', '<circle cx="12" cy="12" r="9"/><path d="M8 13c1.3 2.8 6.7 2.8 8 0M8.5 9h.01M15.5 9h.01"/>'],
        'Документальные': ['121,151,132', '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3zM7 10h5"/>'],
        'Исторические': ['171,147,113', '<path d="M3 9h18L12 4zM5 20h14M7 9v8m5-8v8m5-8v8M4 17h16"/>'],
        'Военные': ['135,149,112', '<path d="M12 3 4 6v5c0 5 3 8 8 10 5-2 8-5 8-10V6zM12 7v9M8 11h8"/>'],
        'ЛГБТ': ['160,122,166', '<path d="M4 16a8 8 0 0 1 16 0M7 16a5 5 0 0 1 10 0M10 16a2 2 0 0 1 4 0"/>']
    };
    var ROWS = [
        { title: 'Рекомендуем вам', path: '__recommend', type: 'movie' },
        { title: 'Топ-10 сегодня', path: 'trending/all/day', type: 'movie', ranked: true },
        { title: 'Новинки кино', path: 'movie/now_playing', type: 'movie', wide: true },
        { title: 'Выберите настроение', path: '__mood' },
        { title: 'Популярные фильмы', path: 'movie/popular', type: 'movie', wide: true },
        { title: 'Популярные сериалы', path: 'tv/popular', type: 'tv', wide: true },
        { title: 'Шедевры кино', path: 'discover/movie', type: 'movie', masterpieces: true },
        { title: 'Скоро выйдут', path: 'movie/upcoming', type: 'movie', upcoming: true },
        { title: 'Потому что вы смотрели', path: '__because', type: 'movie', wide: true },
        { title: 'Новые серии', path: '__episodes', type: 'tv', wide: true },
        { title: 'Вы остановились на первом сезоне', path: '__first', type: 'tv' },
        { title: 'Добавили, но ещё не смотрели', path: '__later', type: 'movie' },
        { title: 'Фильмы на вечер', path: '__evening', type: 'movie', wide: true, discover: { 'with_runtime.gte': 75, 'with_runtime.lte': 135, 'vote_average.gte': 7, 'vote_count.gte': 400, sort_by: 'popularity.desc' } },
        { title: 'До 90 минут', path: '__short', type: 'movie', discover: { 'with_runtime.gte': 40, 'with_runtime.lte': 90, 'vote_count.gte': 100, sort_by: 'vote_average.desc' } },
        { title: 'Скрытые жемчужины', path: '__gems', type: 'movie', discover: { 'vote_count.gte': 100, 'vote_count.lte': 1500, 'vote_average.gte': 7.5, sort_by: 'vote_average.desc' } }
    ];
    var ICON = '<svg viewBox="0 0 64 64"><rect x="6" y="12" width="52" height="40" rx="9" fill="none" stroke="currentColor" stroke-width="4"/><path d="M25 23l17 9-17 9V23z" fill="currentColor"/></svg>';
    var TABS = [{ id: 'home', title: 'Главная' }, { id: 'search', title: 'Поиск' }, { id: 'categories', title: 'Категории' }, { id: 'movie', title: 'Фильмы' }, { id: 'tv', title: 'Сериалы' }, { id: 'favorite', title: 'Моё' }];

    function layout() {
        var stored = Lampa.Storage ? Lampa.Storage.get('lc_layout', {}) : {};
        return stored && typeof stored === 'object' && !Array.isArray(stored) ? stored : {};
    }
    function ordered(items, key, getId) {
        var cfg = layout(), ids = Array.isArray(cfg[key + '_order']) ? cfg[key + '_order'] : [], out = [];
        ids.forEach(function (id) { items.forEach(function (item) { if (getId(item) === id && out.indexOf(item) < 0) out.push(item); }); });
        items.forEach(function (item) { if (out.indexOf(item) < 0) out.push(item); });
        return out;
    }
    function visibleIn(key, id) { var hidden = layout()[key + '_hidden']; return !Array.isArray(hidden) || hidden.indexOf(id) < 0; }
    function rowId(row) { return row.path; }
    function genreId(genre) { return genre.title; }
    function tabId(tab) { return tab.id; }

    function safe(value) {
        return String(value == null ? '' : value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }

    function image(path, size) {
        if (!path) return '';
        if (/^https?:\/\//i.test(path)) return path;
        return Lampa.Api.img(path, size);
    }

    function kind(card, fallback) {
        return card.media_type === 'tv' || card.type === 'tv' || card.first_air_date || card.name || card.number_of_seasons ? 'tv' : (fallback || 'movie');
    }

    function recommendationFeedback() {
        var value = Lampa.Storage ? Lampa.Storage.get('lc_recommend_feedback', {}) : {};
        if (!value || typeof value !== 'object') value = {};
        return { likes: Array.isArray(value.likes) ? value.likes.slice(0, 100) : [], hidden: Array.isArray(value.hidden) ? value.hidden.slice(0, 200) : [] };
    }
    function recommendationKey(card) { return kind(card, 'movie') + ':' + String(card.id); }
    function changedTaste() { Lampa.Storage.set('lc_taste_revision', Number(Lampa.Storage.get('lc_taste_revision', 0)) + 1); }
    var migrationAttempted = {};
    function nativeLikes() {
        try { var list = Lampa.Favorite && Lampa.Favorite.get && Lampa.Favorite.get({ type: 'like' }); return Array.isArray(list) ? list : []; } catch (ignore) { return []; }
    }
    function migrateLikes() {
        var favorite = Lampa.Favorite, storage = Lampa.Storage;
        if (!favorite || !favorite.check || !favorite.add || !favorite.remove || !storage || storage.get('lc_likes_migrated', false)) return;
        var old = recommendationFeedback().likes.filter(function (card) { return card && card.id; });
        try {
            old.forEach(function (card) {
                var key = recommendationKey(card);
                if (!favorite.check(card).like && !migrationAttempted[key]) { migrationAttempted[key] = true; favorite.add('like', card); }
            });
            if (old.every(function (card) { return !!favorite.check(card).like; })) storage.set('lc_likes_migrated', true);
        } catch (ignore) {}
    }
    function likedCards() {
        migrateLikes();
        var cards = nativeLikes(), seen = {};
        cards.forEach(function (card) { if (card && card.id) seen[recommendationKey(card)] = true; });
        if (!Lampa.Storage || !Lampa.Storage.get('lc_likes_migrated', false)) recommendationFeedback().likes.forEach(function (card) {
            if (card && card.id && !seen[recommendationKey(card)]) { cards.push(card); seen[recommendationKey(card)] = true; }
        });
        return cards;
    }
    function tasteIndex() {
        var index = {};
        likedCards().forEach(function (item) { if (item) index[recommendationKey(item)] = true; });
        return index;
    }
    function tasteMarked(card, index) {
        var key = recommendationKey(card);
        return index ? !!index[key] : likedCards().some(function (item) { return item && recommendationKey(item) === key; });
    }
    function tasteBadge(card, index) {
        var marked = tasteMarked(card, index), source = card.source || 'tmdb';
        if ((source !== 'tmdb' && source !== 'cub') || !/^\d+$/.test(String(card.id || ''))) return '';
        return '<span class="lc-taste-badge' + (marked ? ' is-selected' : '') + '" data-taste-key="' + safe(recommendationKey(card)) + '" aria-label="' + (marked ? 'Нравится' : 'Не отмечено как понравившееся') + '"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2 4.4 13C.3 9.1 2.8 3.8 7.1 3.8c2.1 0 3.7 1.1 4.9 2.7 1.2-1.6 2.8-2.7 4.9-2.7 4.3 0 6.8 5.3 2.7 9.2Z"/></svg></span>';
    }
    function kindBadge(card, type) {
        var tv = kind(card, type) === 'tv';
        var icon = tv ? '<rect x="3" y="6" width="18" height="14" rx="2"/><path d="m8 2 4 4 4-4"/>' : '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M8 4v16M16 4v16M3 9h5m8 0h5M3 15h5m8 0h5"/>';
        return '<span class="lc-kind"><svg viewBox="0 0 24 24" aria-hidden="true">' + icon + '</svg>' + (tv ? 'Сериал' : 'Фильм') + '</span>';
    }
    function updateTaste(card, previousState) {
        var feedback = recommendationFeedback(), key = recommendationKey(card), liked = typeof previousState === 'boolean' ? previousState : tasteMarked(card);
        feedback.likes = feedback.likes.filter(function (item) { return item && recommendationKey(item) !== key; });
        if (!liked) feedback.likes.unshift({ id: card.id, title: card.title, name: card.name, media_type: kind(card, 'movie'), poster_path: card.poster_path, backdrop_path: card.backdrop_path, source: 'tmdb' });
        if (Lampa.Favorite && Lampa.Favorite.check && Lampa.Favorite.add && Lampa.Favorite.remove) {
            try {
                var nativeMarked = !!Lampa.Favorite.check(card).like;
                if (liked && nativeMarked) Lampa.Favorite.remove('like', card);
                else if (!liked && !nativeMarked) Lampa.Favorite.add('like', card);
            } catch (ignore) {}
        }
        feedback.hidden = feedback.hidden.filter(function (entry) { return entry !== key; });
        Lampa.Storage.set('lc_recommend_feedback', feedback); changedTaste();
        return !liked;
    }

    function ratingBadge(card) {
        if (!card || card.vote_average == null || String(card.vote_average).trim() === '') return '';
        var value = Number(card.vote_average);
        if (!isFinite(value) || value < 0 || value > 10 || (card.vote_count != null && Number(card.vote_count) === 0) || (value === 0 && card.vote_count == null)) return '';
        var formatted = value.toFixed(1);
        var displayValue = Number(formatted);
        var grade = displayValue >= 8.5 ? 'gold' : displayValue >= 7.5 ? 'good' : displayValue >= 6 ? 'neutral' : 'low';
        return '<span class="lc-rating lc-rating--' + grade + '" aria-label="Оценка ' + formatted + ' из 10">' + (grade === 'gold' ? '<span class="lc-rating__star" aria-hidden="true">★</span>' : '') + formatted + '</span>';
    }


    // Persistent slots hold only public catalogue pages. Personal lists stay local to the current screen.
    // Cache only TMDB paths. The browser owns decoded images and response bytes.
    var cacheGeneration = 0, artworkPaths = {}, artworkKeys = [];
    function cachedArtwork(key) {
        var entry = artworkPaths[key];
        if (!entry) return;
        var age = Date.now() - entry.at;
        if (age >= 0 && age < 300000) return entry.path;
        delete artworkPaths[key];
        artworkKeys.splice(artworkKeys.indexOf(key), 1);
    }
    function rememberArtwork(key, path, generation) {
        if (!key || generation !== cacheGeneration || typeof path !== 'string' || path.length > 1024) return;
        if (!artworkPaths[key]) artworkKeys.push(key);
        artworkPaths[key] = {at:Date.now(), path:path};
        if (artworkKeys.length > 80) delete artworkPaths[artworkKeys.shift()];
    }
    function catalogueSlot(path) { return 'lc_catalogue_v1_' + path; }
    function clearCatalogue() {
        cacheGeneration++;
        artworkPaths = {};
        artworkKeys = [];
        ROWS.forEach(function (row) {
            try { window.localStorage.removeItem(catalogueSlot(row.path)); } catch (ignore) {}
        });
    }
    function catalogueContext() {
        function field(key) { return Lampa.Storage && Lampa.Storage.field && Lampa.Storage.field(key) || ''; }
        return JSON.stringify([VERSION, watchKey(), field('language'), field('tmdb_lang'), field('region'), field('source'), field('adult')]);
    }
    function readCatalogue(slot, scope) {
        try {
            var raw = window.localStorage.getItem(slot);
            if (!raw || raw.length > 56000) return;
            var entry = JSON.parse(raw), age = Date.now() - entry.at;
            if (entry.scope === scope && age >= 0 && age < 300000 && Array.isArray(entry.results) &&
                entry.results.length && entry.results.every(function (card) { return card && card.id && (card.name || card.title); })) return entry;
        } catch (ignore) { /* Network fallback also covers private browsing. */ }
    }
    function saveCatalogue(slot, scope, data) {
        if (!data || !Array.isArray(data.results) || !data.results.length) return;
        try {
            var raw = JSON.stringify({scope:scope, at:Date.now(), results:data.results.slice(0,20)});
            if (raw.length <= 56000) window.localStorage.setItem(slot, raw);
        } catch (ignore) { /* Quota errors must not block rendering. */ }
    }
    function decorateDetailCards(event) {
        var line = event.item;
        if (!line || event.name !== 'cards' || !line.items || !line.use) return;
        function decorate(card) {
            if (!card || !card.data || !card.data.id || !card.render || card._lcDetailDecorated) return;
            var root = $(card.render(true)), view = root.find('.card__view');
            if (!view.length) return;
            card._lcDetailDecorated = true;
            root.addClass('lc-detail-card');
            view.append(kindBadge(card.data, 'movie') + ratingBadge(card.data) + tasteBadge(card.data));
        }
        line.items.forEach(decorate);
        line.use({ onPush: decorate });
    }

    function decorateDetailDescription(event) {
        if (!event.item || !event.item.render || !event.data || !event.data.movie) return;
        var movie = event.data.movie, root = $(event.item.render(true));
        root.addClass('lc-detail-description');
        root.find('.items-line__title').text(movie.first_air_date || movie.name ? 'О сериале' : 'О фильме');
        var details = root.find('.full-descr__details');
        var duration = Number(movie.runtime || (Array.isArray(movie.episode_run_time) && movie.episode_run_time[0])) || 0;
        if (duration > 0) {
            var hours = Math.floor(duration / 60), minutes = duration % 60;
            details.append('<div class="full-descr__info lc-detail-extra"><div class="full-descr__info-name">Длительность</div><div class="full-descr__info-body">' + (hours ? hours + ' ч ' : '') + (minutes ? minutes + ' мин' : '') + '</div></div>');
        }
        if (Array.isArray(movie.genres) && movie.genres.length) {
            var genres = movie.genres.filter(function (genre) { return genre && genre.name; }).map(function (genre) { return genre.name; });
            if (genres.length) details.append('<div class="full-descr__info lc-detail-extra"><div class="full-descr__info-name">Жанры</div><div class="full-descr__info-body">' + safe(genres.join(' · ')) + '</div></div>');
        }
        var cast = event.data.persons && event.data.persons.cast;
        if (!Array.isArray(cast)) return;
        if (!event.link || !Array.isArray(event.link.rows) || !event.link.rows.some(function (row) { return Array.isArray(row) && row[0] === 'persons' && row[1] && row[1].results === cast; })) return;
        cast = cast.filter(function (person) { return person && person.name && person.profile_path; }).slice(0, 4);
        if (!cast.length) return;
        var preview = $('<div class="lc-detail-cast" aria-hidden="true"><div class="lc-detail-cast__title">В главных ролях</div><div class="lc-detail-cast__list"></div></div>');
        var list = preview.find('.lc-detail-cast__list');
        cast.forEach(function (person) {
            list.append('<div class="lc-detail-cast__person"><img loading="lazy" src="' + safe(image(person.profile_path, 'w185')) + '" alt=""><div class="lc-detail-cast__name">' + safe(person.name) + '</div>' + (person.character ? '<div class="lc-detail-cast__role">' + safe(person.character) + '</div>' : '') + '</div>');
        });
        root.find('.full-descr').append(preview);
    }

    function enableDetailReactions(event) {
        var movie = event.data.movie, requestedMethod = event.object && event.object.method;
        var method = requestedMethod === 'tv' || requestedMethod === 'movie' ? requestedMethod : (movie.first_air_date || movie.name ? 'tv' : 'movie');
        var labels = { fire: 'Огонь', nice: 'Нравится', think: 'Интересно', bore: 'Скучно', shit: 'Не понравилось' };
        var records = event.data.reactions && event.data.reactions.result;
        var cub = Lampa.Api && Lampa.Api.sources && Lampa.Api.sources.cub;
        event.body.find('.full-start-new__buttons .button--reaction').remove();
        if (!Array.isArray(records) || !cub || typeof cub.reactionsAdd !== 'function' || !Lampa.Storage) return;
        event.body.find('.full-start-new__reactions .reaction').each(function () {
            var node = this, reaction = $(node), match = (reaction.attr('class') || '').match(/(?:^|\s)reaction--(fire|nice|think|bore|shit)(?:\s|$)/);
            if (!match || node._lcReactionBound) return;
            node._lcReactionBound = true;
            var type = match[1], key = method + '_' + movie.id, pending = false;
            function storedVote() { var mine = Lampa.Storage.get('mine_reactions', {}); return !!(mine && Array.isArray(mine[key]) && mine[key].indexOf(type) >= 0); }
            function hiddenVote() { var hidden = Lampa.Storage.get('lc_reaction_hidden', {}); return !!(hidden && Array.isArray(hidden[key]) && hidden[key].indexOf(type) >= 0); }
            function hasVoted() { return storedVote() && !hiddenVote(); }
            function renderVote() { reaction.toggleClass('reaction--voted', hasVoted()).attr('aria-pressed', hasVoted() ? 'true' : 'false'); }
            function setHidden(hiddenState) {
                var hidden = Lampa.Storage.get('lc_reaction_hidden', {});
                if (!hidden || typeof hidden !== 'object' || Array.isArray(hidden)) hidden = {};
                var types = Array.isArray(hidden[key]) ? hidden[key].filter(function (value) { return value !== type; }) : [];
                if (hiddenState) types.push(type);
                if (types.length) hidden[key] = types; else delete hidden[key];
                Lampa.Storage.set('lc_reaction_hidden', hidden); renderVote();
            }
            function activate() {
                if (pending) return;
                if (storedVote() && (!hasVoted() || typeof cub.reactionsRemove !== 'function')) {
                    pending = true; var hiding = hasVoted(); setHidden(hiding);
                    if (hiding && Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Отметка скрыта на этом устройстве; общий счётчик не изменился.');
                    setTimeout(function () { pending = false; }, 250); return;
                }
                pending = true;
                var removing = hasVoted(), request = removing ? cub.reactionsRemove : cub.reactionsAdd;
                try { request.call(cub, { method: method, id: movie.id, type: type }, function () {
                    pending = false;
                    var mine = Lampa.Storage.get('mine_reactions', {});
                    if (!mine || typeof mine !== 'object' || Array.isArray(mine)) mine = {};
                    if (!Array.isArray(mine[key])) mine[key] = [];
                    if (removing) mine[key] = mine[key].filter(function (value) { return value !== type; });
                    else if (mine[key].indexOf(type) < 0) mine[key].push(type);
                    Lampa.Storage.set('mine_reactions', mine);
                    var record = records.filter(function (item) { return item && item.type === type; })[0];
                    if (record) { record.counter = Math.max(0, (Number(record.counter) || 0) + (removing ? -1 : 1)); reaction.find('.reaction__count').text(Lampa.Utils && Lampa.Utils.bigNumberToShort ? Lampa.Utils.bigNumberToShort(record.counter) : String(record.counter)); }
                    renderVote();
                }, function () { pending = false; if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Не удалось изменить реакцию. Попробуйте ещё раз.'); }); }
                catch (ignore) { pending = false; if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Не удалось изменить реакцию. Попробуйте ещё раз.'); }
            }
            reaction.addClass('selector lc-detail-reaction').attr('role', 'button').attr('aria-label', labels[type]); renderVote();
            reaction.on('hover:focus', function () { if (event.link && event.link.items && event.link.items[0]) event.link.items[0].last = node; });
            reaction.on('hover:enter', activate).on('click', activate);
        });
    }

    function decorateDetail(event) {
        var movie = event.data.movie, body = event.body, link = event.link, object = event.object || {};
        var right = body.find('.full-start-new__right'), head = body.find('.full-start-new__head');
        var isTv = object.method === 'tv' || !!movie.first_air_date || !!movie.name;
        if (!right.length || right.find('.lc-detail-kind').length) return;
        head.removeClass('hide').prepend('<span class="lc-detail-kind"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="15" rx="2"/><path d="M3 10h18M8 5v5m8-5v5"/></svg>' + (isTv ? 'Сериал' : 'Фильм') + '</span>');
        body.find('.full-start-new__details > span:not(.full-start-new__split)').each(function () { var part = $(this); part.text(part.text().replace(/\s*\|\s*/g, ' · ')); });
        var badge = ratingBadge(movie);
        if (badge) { body.find('.rate--tmdb').addClass('lc-detail-native-rating'); body.find('.full-start-new__rate-line').prepend('<span class="lc-detail-rating">' + badge + '<span class="lc-detail-rating-source">TMDB</span></span>'); }
        var logos = movie.images && Array.isArray(movie.images.logos) ? movie.images.logos : [];
        var logo = logos.filter(function (entry) { return entry.file_path && entry.iso_639_1 === 'ru'; })[0] || logos.filter(function (entry) { return entry.file_path && entry.iso_639_1 === 'en'; })[0] || logos.filter(function (entry) { return entry.file_path && !entry.iso_639_1; })[0];
        if (logo) {
            var title = body.find('.full-start-new__title'), logoNode = $('<img class="lc-detail-logo" alt="">');
            logoNode.on('load', function () { title.addClass('lc-detail-title-hidden'); logoNode.addClass('is-ready'); });
            logoNode.on('error', function () { title.removeClass('lc-detail-title-hidden'); logoNode.remove(); });
            title.before(logoNode); logoNode.attr('alt', movie.title || movie.name || '').attr('src', image(logo.file_path, 'w500'));
        }
        var startBlock = body.find('.full-start-new');
        if (startBlock.length) {
            var backButton = $('<button type="button" class="lc-detail-back selector" aria-label="Назад" title="Назад"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 5-7 7 7 7M8 12h12"/></svg></button>');
            backButton.on('hover:focus', function () { if (link && link.items && link.items[0]) link.items[0].last = backButton[0]; });
            backButton.on('hover:enter', function () { Lampa.Activity.backward(); });
            startBlock.find('.full-start-new__left').addClass('lc-with-back').prepend(backButton);
            var startItem = link && link.items && link.items[0];
            var playButton = body.find('.full-start-new__buttons .button--play');
            if (startItem && playButton.length) startItem.last = playButton[0];
            if (startItem && startItem.use) {
                var beforeBack = null;
                startItem.use({ onController: function (controller) {
                    var originalUp = controller.up, originalDown = controller.down;
                    controller.up = function () {
                        var current = startItem.last;
                        var isReaction = current && $(current).hasClass('lc-detail-reaction');
                        if (current !== backButton[0] && (isReaction || (Navigator.canmove && !Navigator.canmove('up')))) {
                            beforeBack = current;
                            Navigator.focus(backButton[0]);
                            return;
                        }
                        if (originalUp) return originalUp.apply(this, arguments);
                    };
                    controller.down = function () {
                        if (startItem.last === backButton[0]) {
                            var target = beforeBack && beforeBack.offsetParent !== null ? beforeBack : playButton[0];
                            if (target && target.offsetParent !== null) { Navigator.focus(target); return; }
                        }
                        if (originalDown) return originalDown.apply(this, arguments);
                    };
                } });
            }
        }
        if (!link || !Array.isArray(link.rows) || !link.items || !link.emit || !link.scroll) return;
        var tabs = [], rows = link.rows, data = event.data;
        function findRow(predicate) { for (var i = 0; i < rows.length; i++) if (predicate(rows[i], i)) return i; return -1; }
        function add(label, index) { if (index >= 0) tabs.push({ title: label, index: index }); }
        add('Описание', findRow(function (row) { return row === 'description' || (Array.isArray(row) && row[0] === 'description'); }));
        if (isTv) add('Сезоны', findRow(function (row) { return Array.isArray(row) && row[0] === 'episodes' && row[1] && row[1].results && row[1].results.length; }));
        add('Актёры', findRow(function (row) { return Array.isArray(row) && row[0] === 'persons' && data.persons && row[1] && row[1].results === data.persons.cast; }));
        add('Создатели', findRow(function (row) { return Array.isArray(row) && row[0] === 'persons' && data.persons && row[1] && row[1].results !== data.persons.cast; }));
        var trailers = body.find('.view--trailer');
        if (data.videos && data.videos.results && data.videos.results.length && trailers.length) {
            tabs.push({ title: 'Трейлеры', trailer: true });
        }
        add('Похожие', findRow(function (row) { return Array.isArray(row) && row[0] === 'cards' && row[1] === data.simular && data.simular && data.simular.results && data.simular.results.length; }));
        add('Коллекции', findRow(function (row) { return Array.isArray(row) && row[0] === 'cards' && row[1] === data.collection && data.collection && data.collection.results && data.collection.results.length; }));
        add('Комментарии', findRow(function (row) { return Array.isArray(row) && row[0] === 'discuss' && row[1] && row[1].results && row[1].results.length; }));
        if (!tabs.length) return;
        var nav = $('<div class="lc-detail-nav"><span class="lc-detail-nav__indicator" aria-hidden="true"></span></div>'), indicator = nav.find('.lc-detail-nav__indicator');
        var trailerPanel = $('<div class="lc-detail-trailers lc-detail-tab-hidden"><div class="lc-detail-trailers__title">Трейлеры</div><div class="lc-detail-trailers__open selector">Открыть трейлеры</div></div>');
        var trailerOpen = trailerPanel.find('.lc-detail-trailers__open');
        trailerOpen.on('hover:focus', function () { if (link.items[0]) link.items[0].last = trailerOpen[0]; });
        trailerOpen.on('hover:enter', function () { trailers.trigger('hover:enter'); });
        function visibleRows(index) {
            var result = [index];
            if (rows[index] === 'description') rows.forEach(function (row, i) { if (Array.isArray(row) && (row[0] === 'metadata_chart' || row[0] === 'metadata_tags')) result.push(i); });
            if (Array.isArray(rows[index]) && rows[index][1] === data.simular && data.recomend) rows.forEach(function (row, i) { if (Array.isArray(row) && row[1] === data.recomend) result.push(i); });
            return result.sort(function (a, b) { return a - b; });
        }
        function refreshRows() {
            link.items.forEach(function (item, index) { if (index && item && item.render) $(item.render(true)).toggleClass('lc-detail-tab-hidden', link._lcDetailRows.indexOf(index) < 0); });
        }
        var firstSection = tabs.filter(function (entry) { return !entry.trailer; })[0];
        link._lcDetailRows = firstSection ? visibleRows(firstSection.index) : [];
        link._lcRefreshDetailRows = refreshRows;
        refreshRows();
        function toggleDetailItem(index, keepVisible) {
            var item = link.items[index];
            if (!item || !item.toggle) return;
            var node = item.render && item.render(true), viewport = window.innerHeight || (document.documentElement && document.documentElement.clientHeight);
            if (node && node[0]) node = node[0];
            var rect = node && node.getBoundingClientRect && node.getBoundingClientRect();
            var keep = keepVisible && rect && viewport && rect.top >= 0 && rect.top < viewport - 24 && rect.bottom > 0 && typeof link.scroll.update === 'function';
            if (!keep) { item.toggle(); return; }
            var update = link.scroll.update;
            try { link.scroll.update = function () {}; item.toggle(); }
            finally { link.scroll.update = update; }
        }
        if (link.use) link.use({
            onlyDown: function () {
                if (link._lcDetailTrailer && link.active === 0) { Navigator.focus(trailerOpen[0]); return; }
                var target = link._lcDetailRows.filter(function (index) { return index > link.active && link.items[index]; })[0];
                if (target != null && link.items[target].toggle) { var fromHero = link.active === 0; link.active = target; toggleDetailItem(target, fromHero); }
            },
            onlyUp: function () {
                if (link.active > 0) {
                    var previous = link._lcDetailRows.filter(function (index) { return index < link.active && link.items[index]; }).pop();
                    link.active = previous == null ? 0 : previous;
                    toggleDetailItem(link.active, link.active === 0);
                } else Lampa.Controller.toggle('head');
            }
        });
        tabs.forEach(function (entry, index) {
            var tab = $('<div class="lc-detail-nav__item selector' + (index === 0 ? ' is-current' : '') + '">' + safe(entry.title) + '</div>');
            tab.on('hover:focus', function () {
                link.active = 0;
                if (link.items[0]) link.items[0].last = tab[0];
                if (tab[0] && tab[0].offsetWidth) indicator.css({ width: tab[0].offsetWidth + 'px', transform: 'translateX(' + tab[0].offsetLeft + 'px)', opacity: 1 });
                if (nav[0] && tab[0]) { var left = tab[0].offsetLeft, right = left + tab[0].offsetWidth; if (left < nav[0].scrollLeft) nav[0].scrollLeft = left; else if (right > nav[0].scrollLeft + nav[0].clientWidth) nav[0].scrollLeft = right - nav[0].clientWidth; }
            });
            tab.on('hover:enter', function () {
                nav.find('.lc-detail-nav__item').removeClass('is-current'); tab.addClass('is-current');
                if (link.destroyed) return;
                link._lcDetailTrailer = !!entry.trailer;
                link._lcDetailRows = entry.trailer ? [] : visibleRows(entry.index);
                trailerPanel.toggleClass('lc-detail-tab-hidden', !entry.trailer);
                if (!entry.trailer && link.items.length <= entry.index && document.createDocumentFragment) {
                    link.fragment = document.createDocumentFragment();
                    while (link.items.length <= entry.index && link.items.length < rows.length) { var before = link.items.length; link.emit('createAndAppend', rows[before]); if (link.items.length === before) break; }
                    link.scroll.append(link.fragment);
                }
                refreshRows();
                if (entry.trailer && link.items[0] && link.items[0].render && Lampa.Controller.collectionSet && Lampa.Controller.collectionFocus) {
                    var start = link.items[0].render(true);
                    link.items[0].last = tab[0];
                    Lampa.Controller.collectionSet(start);
                    Lampa.Controller.collectionFocus(tab[0], start);
                }
            });
            nav.append(tab);
        });
        if (startBlock.length) { startBlock.append(nav); startBlock.append(trailerPanel); } else { right.append(nav); right.append(trailerPanel); }
    }

    // Native markers belong to a release. Online markers belong to an episode.
    // Keep requests opt-in, tied to one session, and independent of playback startup.
    var skipCache = [];
    function skipSetting(key, fallback) {
        return Lampa.Storage && Lampa.Storage.get ? Lampa.Storage.get(key, fallback) : fallback;
    }
    function skipKind(m) {
        var label = String(m.type || m.label || '') + ' ' + String(m.title || '');
        if (/post.?credit|after.?credit|после титр|mid.?credit/i.test(label)) return 'scene';
        if (/preview|trailer|анонс/i.test(label)) return 'preview';
        if (/credits?|outro|титр|^ed\b/i.test(label)) return 'tail';
        if (/recap|previously|повтор|предыдущ/i.test(label)) return 'recap';
        if (/intro|opening|заставк|^op\b/i.test(label)) return 'intro';
        return '';
    }
    function skipValid(m,duration) {
        return m && isFinite(m.start) && isFinite(m.end) && m.start >= 0 &&
            m.start < Math.min(600,duration*.45) && m.end <= duration*.55 &&
            m.end-m.start >= 5 && m.end-m.start <= 240;
    }
    function skipParse(body,ep) {
        var result = [];
        if (!body || typeof body !== 'object' ||
            (body.season != null && +body.season !== ep.season) ||
            (body.episode != null && +body.episode !== ep.episode) ||
            (body.imdb_id && body.imdb_id !== ep.imdb) ||
            (body.tmdb_id && +body.tmdb_id !== ep.id)) return result;
        function read(value,type) {
            if (!value || typeof value !== 'object') return;
            if (value.videoId && value.videoId !== ep.imdb+':'+ep.season+':'+ep.episode) return;
            if (type === 'scene') {result.push({type:'scene'});return;}
            var a = value.start_ms != null ? value.start_ms/1000 : value.start_sec != null ? +value.start_sec : value.start;
            var b = value.end_ms != null ? value.end_ms/1000 : value.end_sec != null ? +value.end_sec : value.end;
            if (type === 'tail') {
                if (b != null && isFinite(b)) result.push({type:'tail',end:+b});
                return;
            }
            if ((type === 'intro' || type === 'recap') && a != null && b != null && isFinite(a) && isFinite(b) && +a >= 0 && +b > +a) {
                result.push({type:type,start:+a,end:+b,source:'online'});
            }
        }
        if (Array.isArray(body)) body.slice(0,40).forEach(function (m) {if (m) read(m,skipKind(m));});
        else {
            ['intro','recap','credits','outro','post_credits','mid_credits'].forEach(function (name) {
                var value = body[name];
                (Array.isArray(value) ? value.slice(0,10) : [value]).forEach(function (m) {
                    read(m,skipKind({type:name}));
                });
            });
            if (body.post_credits===true || body.mid_credits===true) result.push({type:'scene'});
            if (body.no_intro === true) result.push({type:'no_intro'});
            if (body.no_recap === true) result.push({type:'no_recap'});
        }
        return result;
    }
    function skipReconcile(groups,duration) {
        var result = [];
        ['intro','recap'].forEach(function (kind) {
            var votes = [], conflict = false;
            groups.forEach(function (list) {
                var found;
                list.forEach(function (m) {
                    if (m.type === 'no_'+kind) conflict = true;
                    if (m.type !== kind || !skipValid(m,duration)) return;
                    if (found) conflict = true;
                    else found = m;
                });
                if (found) votes.push(found);
            });
            if (!votes.length) return;
            var ref = votes[0];
            var agree = votes.every(function (m) {return Math.abs(m.start-ref.start)<=2 && Math.abs(m.end-ref.end)<=2;});
            result.push({type:kind,start:ref.start,end:ref.end,source:'online',trusted:!conflict && agree && votes.length>=2});
        });
        if (result.length===2 && result[0].start<result[1].end && result[1].start<result[0].end) {
            result[0].trusted = result[1].trusted = false;
        }
        return result;
    }
    function skipLoad(s,live) {
        if (s.type !== 'tv' || !s.smart.mode || !s.smart.online || typeof window === 'undefined' || !window.XMLHttpRequest) return;
        var card = s.card || {}, id = Number(s.key.split('_').pop()), imdb = s.smart.imdb || card.imdb_id || (card.external_ids || {}).imdb_id;
        var ep = {id:id,imdb:imdb,season:+s.season,episode:+s.episode};
        if (!(id>0) || (card.id && +card.id !== id) || (card.source && !/^(tmdb|cub)$/.test(card.source)) ||
            !(ep.season>0 && ep.episode>0) || !/^\d+$/.test(String(s.season)) || !/^\d+$/.test(String(s.episode))) return;
        if (!/^tt\d{7,10}$/.test(imdb) && !s.smart.resolved && Lampa.Api && Lampa.Api.sources &&
            Lampa.Api.sources.tmdb && Lampa.Api.sources.tmdb.get) {
            s.smart.resolved=true;
            s.smart.waiting=true;
            var settled=false;
            function proceed(ids) {
                if (settled || !live() || s.profile!==watchKey()) return;
                settled=true;
                clearTimeout(s.smart.timer);
                s.smart.waiting=false;
                if (ids && /^tt\d{7,10}$/.test(ids.imdb_id)) s.smart.imdb=ids.imdb_id;
                skipLoad(s,live);
            }
            s.smart.timer=setTimeout(proceed,1800);
            try {Lampa.Api.sources.tmdb.get('tv/'+id+'/external_ids',{},proceed,function () {proceed();});}
            catch (ignore) {proceed();}
            return;
        }
        var key = [s.profile,id,ep.season,ep.episode,imdb].join('|');
        var hit = skipCache.filter(function (c) {return c.key===key && c.until>Date.now();})[0];
        if (hit) {s.smart.groups=hit.groups;s.smart.duration=0;if (s.smart.onReady) s.smart.onReady();return;}
        s.smart.waiting=true;
        var suffix = '&season='+ep.season+'&episode='+ep.episode;
        var urls = ['https://api.theintrodb.org/v4/media?tmdb_id='+id+suffix];
        if (/^tt\d{7,10}$/.test(imdb)) {
            urls.push('https://api.introdb.app/segments?imdb_id='+imdb+suffix);
            urls.push('https://introhater.com/api/segments/'+imdb+':'+ep.season+':'+ep.episode);
        }
        var groups = [], remaining = urls.length, requests = s.smart.requests;
        function complete(index,list) {
            if (!live() || s.profile !== watchKey()) return;
            groups[index]=list;
            if (--remaining) return;
            s.smart.waiting=false;
            s.smart.groups=groups;
            s.smart.duration=0;
            if (s.smart.onReady) s.smart.onReady();
            if (groups.some(function (g) {return g.length;})) {
                skipCache.unshift({key:key,until:Date.now()+3600000,groups:groups});
                if (skipCache.length>40) skipCache.pop();
            }
        }
        urls.forEach(function (url,index) {
            var xhr, ended=false;
            function done() {
                if (ended) return;
                ended=true;
                var list=[];
                try {if (xhr.status===200 && xhr.responseText.length<100000) list=skipParse(JSON.parse(xhr.responseText),ep);} catch (ignore) {}
                complete(index,list);
            }
            try {
                xhr=new window.XMLHttpRequest();
                requests.push(xhr);
                xhr.open('GET',url,true);xhr.timeout=4000;
                xhr.onload=xhr.onerror=xhr.ontimeout=xhr.onabort=done;
                xhr.send();
            } catch (ignore) {done();}
        });
    }
    function skipGap(media) {
        try {
            var tracks=media && media.textTracks;
            for (var i=0;tracks && i<tracks.length;i++) {
                var track=tracks[i];
                if (track.mode==='disabled' || !/^(subtitles|captions)$/.test(track.kind)) continue;
                var cues=track.cues, last=0, best=0, candidate;
                if (!cues || cues.length<3) continue;
                for (var j=0;j<cues.length && j<500;j++) {
                    var cue=cues[j], start=+cue.startTime, gap=start-last;
                    if (last>360) break;
                    if (gap>=15 && gap<=150 && gap>best) {
                        best=gap;candidate={type:'intro',start:last,end:start,source:'subs',trusted:false};
                    }
                    last=Math.max(last,+cue.endTime);
                }
                if (candidate) return candidate;
            }
        } catch (ignore) {}
    }
    function skipState() {
        return {mode:cinemaNumber('lc_skip_mode',2,[0,1,2,3]),recap:skipSetting('lc_skip_recap',true),
            online:skipSetting('lc_skip_online',false),subs:skipSetting('lc_skip_subs',true),
            protect:skipSetting('lc_skip_protect',true),groups:[],requests:[],tries:0,next:0};
    }
    function skipUpdate(s,media) {
        var st=s.smart, d=s.duration, t=s.current;
        if (st.duration!==d) {
            st.duration=d;st.marks=[];st.scene=false;s.tail=null;
            var seg=s.segments, nativeList=seg && Array.isArray(seg.skip) && Math.abs(+seg.duration_ms/1000-d)<=2 ? seg.skip : [];
            nativeList.forEach(function (m) {
                if (!m) return;
                var kind=skipKind(m), detected=watchMarker(m,d);
                if (kind==='scene' || (kind==='tail' && +m.end<d-2)) st.scene=true;
                if (detected==='tail' && (!kind || kind==='tail')) s.tail=m;
                if (detected==='intro' && (!kind || kind==='intro' || kind==='recap')) {
                    var item={type:kind||'intro',start:+m.start,end:+m.end,source:'native'};
                    item.trusted=!!kind && skipValid(item,d) && Math.abs(seg.duration_ms/1000-d)<=2;
                    st.marks.push(item);
                }
            });
            st.groups.forEach(function (g) {g.forEach(function (m) {
                if (m.type==='scene' || (m.type==='tail' && m.end<d-2)) st.scene=true;
            });});
            skipReconcile(st.groups,d).forEach(function (m) {
                st.marks.forEach(function (nativeMark) {
                    if (nativeMark.type===m.type && (Math.abs(nativeMark.start-m.start)>2 || Math.abs(nativeMark.end-m.end)>2)) nativeMark.trusted=false;
                });
                if (!st.marks.some(function (b) {return b.type===m.type || (b.start<m.end && m.start<b.end);})) st.marks.push(m);
            });
        }
        if (st.waiting || !st.mode || s.type!=='tv' || !st.subs || t>360 || st.tries>=4 || t<st.next ||
            st.marks.some(function (m) {return m.type==='intro';})) return;
        st.next=t+3;st.tries++;
        var gap=skipGap(media);
        if (skipValid(gap,d) && !st.marks.some(function (m) {return m.start<gap.end && gap.start<m.end;})) st.marks.push(gap);
    }
    function skipChoice(s,m,value) {
        var storage='lc_skip_choices_'+s.profile, name=s.key+'_'+m.type;
        var choices=skipSetting(storage,[]);
        if (!Array.isArray(choices)) choices=[];
        if (value===undefined) return choices.indexOf(name)>=0;
        choices=choices.filter(function (key) {return key!==name;});
        if (value) choices.unshift(name);
        try {Lampa.Storage.set(storage,choices.slice(0,150));} catch (ignore) {}
    }
    // The local key stays out of Lampa's synced settings.
    function companionLocal(name, value) {
        try {
            var store=window.localStorage, key='cinema_companion_'+name;
            if (value===null) store.removeItem(key);
            else if (value!==undefined) store.setItem(key,value);
            return store.getItem(key)||'';
        } catch (ignore) {return '';}
    }
    function companionRequest(body, callback) {
        var sent=false;
        function finish(data) {
            if (sent) return;
            sent=true;
            if (callback) callback(data && data.ok ? data : null);
        }
        try {
            if (body.op!=='pair') {
                body.key=companionLocal('key');
                if (!body.key) return finish();
            }
            var req=new window.XMLHttpRequest();
            req.open('POST','http://127.0.0.1:37941/v1',true);
            req.timeout=3000;
            req.onerror=req.ontimeout=req.onabort=function () {finish();};
            req.onload=function () {
                var response;
                try {response=JSON.parse(req.responseText);} catch (ignore) {}
                finish(response);
            };
            req.send(JSON.stringify(body));
        } catch (ignore) {finish();}
    }
    function companionPacket(s,op) {
        var st=s.smart, nativeDuration=+(s.segments||{}).duration_ms||0;
        s.duration=nativeDuration/1000 || s.length || 3600;
        st.duration=0;
        skipUpdate(s,null);
        var packet={op:op,id:s.id,duration:nativeDuration,mode:st.mode,sleep:cinemaNumber('lc_sleep',0,[0,15,30,60]),
            remaining:skipSetting('lc_remaining',false),marks:[],next:false};
        if (!st.mode) return packet;
        if (s.type==='tv') st.marks.slice(0,6).forEach(function (m) {
            if (!skipValid(m,s.duration) || (m.type==='recap'&&!st.recap)) return;
            packet.marks.push({type:m.type,a:Math.round(m.start*1000),b:Math.round(m.end*1000),
                trusted:!!m.trusted&&!st.waiting,remember:skipChoice(s,m)});
        });
        if (s.next && s.tail && !st.waiting && !(st.protect&&st.scene)) {
            packet.next=true;
            packet.marks.push({type:'next',a:Math.round(s.tail.start*1000),b:nativeDuration});
        }
        return packet;
    }
    function companionStart(x,data,list,live) {
        if (!companionLocal('key')) return;
        var t=data.timeline, type=String(t.card).match(/(?:^|_)(tv|movie)_\d+$/);
        if (!type) return;
        var s={id:Date.now().toString(36)+Math.random().toString(36).slice(2),key:t.card,profile:x.profile,
            season:t.season,episode:t.episode,card:data.card,type:type[1],segments:data.segments,
            current:0,length:+t.duration,smart:skipState()};
        s.smart.subs=false;
        list.some(function (item,i) {
            if (!item || !item.timeline || item.timeline.hash!==t.hash) return false;
            var n=list[i+1] && list[i+1].timeline;
            s.next=!!n && !n.stop_recording && n.card===t.card && +n.season===+t.season && +n.episode===+t.episode+1;
            return true;
        });
        x.link=s;x.hash=t.hash;
        var ready=false,changed=false;
        s.smart.onReady=function () {
            if (live() && s.profile===watchKey()) {
                if (ready) companionRequest(companionPacket(s,'marks'));
                else changed=true;
            }
        };
        skipLoad(s,live);
        var packet=companionPacket(s,'start');
        companionRequest(packet,function (result) {
            ready=!!result;
            if (ready && changed) s.smart.onReady();
        });
    }
    function cinemaNumber(name, fallback, allowed) {
        var value = Number(Lampa.Storage && Lampa.Storage.get ? Lampa.Storage.get(name, fallback) : fallback);
        return allowed.indexOf(value) >= 0 ? value : fallback;
    }
    function watchedPercent() { return cinemaNumber('lc_finished_percent', 90, [85, 90, 95, 100]); }
    function minimumWatch() { return cinemaNumber('lc_min_seconds', 60, [15, 30, 60, 120]); }
    function reachedEnd(time, duration, percent) {
        return +duration > 0 && +time > 0 ? +time >= +duration * watchedPercent() / 100 : +percent >= watchedPercent();
    }
    function markWatched(card, watch) {
        var t = Lampa.Timeline, series = kind(card, 'movie') === 'tv';
        if (!t || !t.link || !watch || (series && !(+watch.episode > 0))) return false;
        var link = t.link(card, watch.season, watch.episode);
        if (!link || !link.card) return false;
        var record = {season:watch.season, episode:watch.episode, done:true, at:Date.now()};
        var entries = t.filename && Lampa.Storage.get(t.filename(), {}), hash, latest = -1;
        Object.keys(entries || {}).forEach(function (key) {
            var item = entries[key];
            if (!item || item.card !== link.card || (series && (+item.episode !== +watch.episode || +item.season !== +watch.season))) return;
            if ((+item.updated || 0) > latest) { hash = key; latest = +item.updated || 0; }
        });
        if (t.update) {
            var view = hash ? entries[hash] : series ? t.watchedEpisode && t.watchedEpisode(card, watch.season, watch.episode, true) : t.watched && t.watched(card, true);
            if (view && (hash || view.hash)) {
                var duration = +view.duration || +watch.duration || 0;
                var value = {hash:hash || view.hash, card:link.card, percent:100, time:duration, duration:duration, updated:record.at};
                if (series) { value.season = watch.season; value.episode = watch.episode; }
                if (view.profile != null) value.profile = view.profile;
                t.update(value);
            }
        }
        saveWatch(link.card, record);
        setCreditsCompleted(link.card, !series || isFinalSeriesEpisode(card, watch.season, watch.episode));
        return true;
    }
    function continueTimelineIndex() {
        var timeline = Lampa.Timeline;
        if (!timeline || !timeline.filename || !timeline.link || !Lampa.Storage || !Lampa.Storage.get) return null;
        try {
            var entries = Lampa.Storage.get(timeline.filename(), {}), index = {};
            if (!entries || typeof entries !== 'object') return index;
            Object.keys(entries).forEach(function (key) {
                var entry = entries[key];
                if (!entry || typeof entry !== 'object') return;
                var id = typeof entry.card + ':' + String(entry.card), group = index[id] || (index[id] = {});
                if (!group.any || (Number(entry.updated) || 0) > (Number(group.any.updated) || 0)) group.any = entry;
                if (entry.season != null && entry.episode != null && /^\d+$/.test(String(entry.season)) && /^\d+$/.test(String(entry.episode)) && (!group.series || (Number(entry.updated) || 0) > (Number(group.series.updated) || 0))) group.series = entry;
            });
            return index;
        } catch (ignore) { return null; }
    }
    function continueDetails(card, timelineIndex) {
        var result = { progress: 0, season: null, episode: null, time: 0, duration: 0 }, timeline = Lampa.Timeline;
        if (!timeline) return result;
        var series = kind(card, 'movie') === 'tv', latest = null;
        try {
            if (timeline.filename && timeline.link && Lampa.Storage && Lampa.Storage.get) {
                var link = timeline.link(card, 0, 0), entries = timelineIndex ? null : Lampa.Storage.get(timeline.filename(), {});
                if (link && link.card && timelineIndex) {
                    var group = timelineIndex[typeof link.card + ':' + String(link.card)];
                    latest = group && (series ? group.series : group.any) || null;
                } else if (link && link.card && entries && typeof entries === 'object') Object.keys(entries).forEach(function (key) {
                    var entry = entries[key];
                    if (!entry || typeof entry !== 'object' || entry.card !== link.card) return;
                    if (series && (entry.season == null || entry.episode == null || !/^\d+$/.test(String(entry.season)) || !/^\d+$/.test(String(entry.episode)))) return;
                    if (!latest || (Number(entry.updated) || 0) > (Number(latest.updated) || 0)) latest = entry;
                });
            }
            if (!latest && !series && timeline.watched && card.original_title) {
                var value = timeline.watched(card, true);
                latest = typeof value === 'number' ? { percent: value } : value;
            }
            if (!latest && series && Lampa.Storage && Lampa.Storage.get && Lampa.Utils && Lampa.Utils.hash) {
                // The index lives for one render, including its online fallback.
                var history = timelineIndex && timelineIndex.online;
                if (!history) {
                    history = Lampa.Storage.get('online_watched_last', {}) || {};
                    if (timelineIndex) timelineIndex.online = history;
                }
                var remembered = history[Lampa.Utils.hash(card.original_name || card.original_title || '')];
                if (remembered && /^\d+$/.test(String(remembered.season)) && /^\d+$/.test(String(remembered.episode))) {
                    result.season = Number(remembered.season); result.episode = Number(remembered.episode);
                    if (timeline.watchedEpisode) latest = timeline.watchedEpisode(card, result.season, result.episode, true);
                }
            }
            if (latest) {
                if (series && latest.season != null && latest.episode != null) { result.season = Number(latest.season); result.episode = Number(latest.episode); }
                result.updated = Number(latest.updated) || 0;
                result.progress = Math.max(0, Math.min(100, Number(latest.percent) || 0));
                result.time = Math.max(0, Number(latest.time) || 0); result.duration = Math.max(0, Number(latest.duration) || 0);
            }
        } catch (ignore) {}
        return result;
    }
    function continueCaption(info) {
        var parts = [];
        if (info.season != null && info.episode != null && isFinite(info.season) && isFinite(info.episode)) parts.push('Сезон ' + info.season + ' · Серия ' + info.episode);
        if (info.next) parts.push("Следующая серия");
        var remaining = info.duration > info.time && info.time > 0 ? Math.ceil((info.duration - info.time) / 60) : 0;
        if (remaining > 0) parts.push('Осталось ' + (remaining >= 60 ? Math.floor(remaining / 60) + ' ч ' : '') + (remaining % 60 ? remaining % 60 + ' мин' : ''));
        else if (info.time > 0) parts.push('Просмотрено ' + Math.max(1, Math.floor(info.time / 60)) + ' мин');
        return parts.join('  ·  ');
    }

    function creditsStorageKey() {
        try { return 'lc_completed_credits_' + (Lampa.Timeline && Lampa.Timeline.filename ? Lampa.Timeline.filename() : 'default'); }
        catch (ignore) { return 'lc_completed_credits_default'; }
    }
    function creditsCompleted() {
        try {
            var saved = Lampa.Storage && Lampa.Storage.get ? Lampa.Storage.get(creditsStorageKey(), {}) : {};
            return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
        } catch (ignore) { return {}; }
    }
    function setCreditsCompleted(key, completed) {
        if (!key || !Lampa.Storage || !Lampa.Storage.set) return;
        try {
            var old = creditsCompleted(), next = {};
            Object.keys(old).forEach(function (item) { if (item !== key) next[item] = old[item]; });
            if (completed) next[key] = Date.now();
            Lampa.Storage.set(creditsStorageKey(), next);
        } catch (ignore) {}
    }
    function isFinalSeriesEpisode(card, season, episode) {
        if (!card || !card.last_episode_to_air || card.next_episode_to_air) return false;
        var status = String(card.status || '').toLowerCase(), last = card.last_episode_to_air;
        return (status === 'ended' || status === 'canceled' || status === 'cancelled') && season != null && episode != null && last.season_number != null && last.episode_number != null && Number(season) === Number(last.season_number) && Number(episode) === Number(last.episode_number);
    }
    function continueIsComplete(card, info, completed) {
        var key;
        try { key = Lampa.Timeline && Lampa.Timeline.link && Lampa.Timeline.link(card, 0, 0); } catch (ignore) {}
        if (key && key.card && completed[key.card]) return true;
        if (info.progress < 100) return false;
        return kind(card, 'movie') !== 'tv' || isFinalSeriesEpisode(card, info.season, info.episode);
    }
    function watchKey() { return 'lc_watch_' + creditsStorageKey(); }
    function watchState() { return Lampa.Storage && Lampa.Storage.get ? Lampa.Storage.get(watchKey(), {}) || {} : {}; }
    function saveWatch(id, value) {
        var all = watchState();
        if (value) all[id] = value;
        else delete all[id];
        Lampa.Storage.set(watchKey(), all);
    }
    function episodeAfter(card, info) {
        var season = Number(info.season), episode = Number(info.episode);
        if (!season || !episode) return null;
        var last = card.last_episode_to_air, count = 0;
        (Array.isArray(card.seasons) ? card.seasons : []).forEach(function (part) {
            if (part && +part.season_number === season) count = +part.episode_count;
        });
        if (last && (+last.season_number < season || (+last.season_number === season && +last.episode_number <= episode))) return { waiting: true };
        if (count && episode >= count) {
            if (!last || +last.season_number <= season) return { waiting: true };
            return { season: season + 1, episode: 1 };
        }
        if (count || (last && +last.season_number === season)) return { season: season, episode: episode + 1 };
        return null;
    }
    function nextInPlaylist(s) {
        var list = Lampa.PlayerPlaylist;
        if (s.type !== 'tv' || !list || !list.canNext || !list.canNext() || !list.get || !list.position || !list.next) return;
        var item = list.get()[list.position() + 1], n = item && item.timeline;
        if (!n || n.card !== s.key || !(+s.season > 0 && +s.episode > 0)) return;
        if ((+n.season === +s.season && +n.episode === +s.episode + 1) ||
            (+n.season === +s.season + 1 && +n.episode === 1 && (!s.card || !(s.card.seasons || []).some(function (part) {
                return +part.season_number === +s.season && +part.episode_count > +s.episode;
            })))) return item;
    }
    // Keep only identifiers. Lampa rebuilds the playlist and stream URL on the current server.
    var pendingFile = null;
    function savedFile(card, info) {
        if (!Lampa.Timeline || !Lampa.Timeline.link || !info) return;
        var link = Lampa.Timeline.link(card, info.season || 0, info.episode || 0);
        var list = Lampa.Storage.get('lc_files_' + watchKey(), []);
        if (!link || !Array.isArray(list)) return;
        return list.filter(function (file) {
            return file.key === link.card && file.season === (+info.season || 0) && file.episode === (+info.episode || 0) &&
                /^[a-f0-9]{40,64}$/i.test(file.hash) && file.file >= 0;
        })[0];
    }
    function rememberFiles(data, entries) {
        var t = data && data.timeline;
        if (!t || !t.card || !/^[a-f0-9]{40,64}$/i.test(data.torrent_hash) || !(+data.id >= 0)) return;
        var key = 'lc_files_' + watchKey(), records = Lampa.Storage.get(key, []);
        if (!Array.isArray(records)) records = [];
        var next = [data].concat(entries || []).filter(function (entry, i) {
            var n = entry && entry.timeline;
            return n && n.card === t.card && entry.torrent_hash === data.torrent_hash && +entry.id >= 0 &&
                (!i || (+n.season === +t.season && +n.episode === +t.episode + 1) || (+n.season === +t.season + 1 && +n.episode === 1));
        }).map(function (entry) {
            return {key:t.card, hash:data.torrent_hash, file:+entry.id, season:+entry.timeline.season || 0, episode:+entry.timeline.episode || 0};
        });
        Lampa.Storage.set(key, next.concat(records.filter(function (old) {
            return !next.some(function (n) { return old.key === n.key && old.season === n.season && old.episode === n.episode; });
        })).slice(0, 120));
    }
    function resumeFileEvent(e) {
        if (!e) return;
        if (e.type === 'list_close' || e.type === 'onenter' || e.type === 'onlong') pendingFile = null;
        if (e.type === 'onenter') rememberFiles(e.element, e.items);
        var request = pendingFile, file = e.element, t = file && file.timeline;
        if (!request || e.type !== 'render' || !t) return;
        var rec = request.rec;
        if (file.torrent_hash !== rec.hash || +file.id !== rec.file || t.card !== rec.key ||
            (+t.season || 0) !== rec.season || (+t.episode || 0) !== rec.episode) return;
        setTimeout(function () {
            if (request !== pendingFile) return;
            pendingFile = null;
            if (request.profile === watchKey() && request.expires >= Date.now() && Lampa.Controller.enabled().name === 'modal' &&
                $(e.item).closest('.modal').is(':visible')) $(e.item).trigger('hover:enter');
        }, 0);
    }
    function watchFiles() {
        if (!Lampa.Listener || !Lampa.Listener.follow) return;
        Lampa.Listener.follow('torrent_file', function (e) {
            if (!inCinemaContext()) return;
            resumeFileEvent(e);
            if (!e || !e.element || !e.item) return;
            var t = e.element.timeline, row = $(e.item);
            if (!t || !t.hash) return;
            function paint() {
                row.find('.lc-watch-mark').remove();
                var done = t.percent >= 100 || reachedEnd(t.time, t.duration, t.percent), left = Math.ceil((t.duration - t.time) / 60);
                row.toggleClass('lc-viewed', done);
                if (done || (left > 0 && t.time >= minimumWatch())) {
                    var label = $('<div class="lc-watch-mark"></div>').text(done ? '✓ Просмотрено' : 'Продолжить · ' + left + ' мин');
                    var title = row.find('.torrent-serial__body,.torrent-file__title').first();
                    title.append(label);
                }
            }
            if (e.type === 'render' || e.type === 'onfocus') paint();
            if (e.type !== 'onlong' || !e.menu) return;
            function mark(done, play) {
                t.percent = done ? 100 : 0;
                t.time = done ? t.duration || 0 : 0;
                Lampa.Timeline.update(t);
                if (t.card) {
                    saveWatch(t.card, null);
                    setCreditsCompleted(t.card, done && !t.episode);
                }
                if (e.element.viewed && (!done || t.duration) && Lampa.Storage.field && Lampa.Storage.field('torrserver_tracktimecode')) e.element.viewed(t.time);
                paint();
                Lampa.Controller.toggle('modal');
                if (play) row.trigger('hover:enter');
            }
            e.menu.forEach(function (entry) {
                if (entry.timeclear || entry.timefull) {
                    entry.title = entry.timefull ? 'Отметить просмотренным' : 'Сбросить прогресс';
                    entry.onSelect = function () { mark(!!entry.timefull, false); };
                }
            });
            e.menu.unshift({ title: 'Начать заново', onSelect: function () { mark(false, true); } });
        });
    }
    var externalRevision = 0, onExternalProgress;
    function setupCreditsTracking() {
        var player = Lampa.Player, video = Lampa.PlayerVideo, session, popup, pending, ctl = Lampa.Controller;
        if (!player || !player.listener || !player.listener.follow || !video || !video.listener || !video.listener.follow) return;
        watchFiles();
        function active() { return ctl && ctl.enabled && ctl.enabled().name; }
        function dismiss() {
            if (!popup) return;
            popup.remove(); popup = null;
            if (active() === 'lc_watch') ctl.toggle('player');
        }
        function prompt(s, label, action, next, skip) {
            if (!ctl || !ctl.add || !player.render || typeof $ !== 'function' || active() !== 'player') return false;
            popup = $('<div class="lc-watch-prompt"></div>');
            var accept = $('<div class="selector lc-watch-accept"></div>').text(label);
            if (next) {
                var t = next.timeline, caption = 'Сезон ' + t.season + ' · Серия ' + t.episode;
                var minutes = Math.round(((t.duration || 0) / 60) || next.runtime || 0);
                if (minutes) caption += ' · ' + minutes + ' мин';
                var art = next.thumbnail || next.img;
                if (art && !/img_broken/.test(art)) popup.append($('<img alt="">').attr('src', art));
                popup.append($('<small></small>').text(caption)).append($('<strong></strong>').text(next.fname || next.title || 'Следующая серия'));
                popup.append('<div class="lc-watch-count">Следующая серия через ' + s.delay + ' с</div>');
                accept.prepend('<svg class="lc-watch-ring" viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9155" fill="none" stroke="currentColor" stroke-width="3" stroke-dasharray="100 100"/></svg>');
            }
            if (skip && s.autoAt) popup.append('<div class="lc-watch-count">Пропуск через 4 с · Назад — отменить</div>');
            function cancel() {
                if (skip) {
                    if (s.autoAt && s.smart.mode===2) skipChoice(s,skip,false);
                    s.autoAt=0; s.intro=null;
                } else s.cancelled = true;
                dismiss();
            }
            var owner=popup;
            accept.on('hover:enter', function () {
                if (session === s && popup === owner && s.profile === watchKey()) { dismiss(); action(); }
            });
            popup.append(accept);
            if (next) popup.append($('<div class="selector">Остаться на титрах</div>').on('hover:enter', cancel));
            $(player.render()).append(popup);
            ctl.add('lc_watch', {
                toggle: function () { if (popup) { ctl.collectionSet(popup); ctl.collectionFocus(accept[0], popup); } },
                up: function () { if (popup) Navigator.focus(accept[0]); },
                down: function () { if (next && popup) Navigator.focus(popup.find('.selector').last()[0]); else cancel(); },
                left: cancel, right: cancel, back: cancel,
                gone: function () {
                    if (popup===owner) {
                        popup.remove(); popup=null;
                        if (skip) {s.intro=null; s.autoAt=0;} else s.cancelled=true;
                    }
                }
            });
            ctl.toggle('lc_watch');
            return true;
        }
        function complete(s) {
            if (s.done || s.profile !== watchKey()) return;
            s.done = true;
            var next = nextInPlaylist(s);
            var record = { season: s.season, episode: s.episode, done: true, at: Date.now() };
            if (next) record.next = { season: next.timeline.season, episode: next.timeline.episode };
            saveWatch(s.key, record);
            if (s.type === 'movie' || isFinalSeriesEpisode(s.card, s.season, s.episode)) setCreditsCompleted(s.key, true);
        }
        function finish() {
            var s = session;
            session = null;
            if (s && s.smart && s.smart.timer) clearTimeout(s.smart.timer);
            if (s && s.smart) s.smart.requests.forEach(function (xhr) {try {xhr.abort();} catch (ignore) {}});
            dismiss();
            if (s && !s.duration && !s.meta.time && s.profile === watchKey() && !watchState()[s.key]) saveWatch(s.key, {brief: true});
            if (!s || !s.duration || s.profile !== watchKey() || s.meta.stop_recording) return;
            if (s.current >= s.duration * s.threshold / 100) complete(s);
            if (!s.done && s.current < minimumWatch() && !watchState()[s.key]) saveWatch(s.key, {brief: true});
            if (s.done && s.meta.handler) {
                s.meta.percent = 100; s.meta.time = s.duration;
                s.meta.handler(100, s.duration, s.duration);
            }
        }
        // Give Cinema ownership of intro and credits only during internal player setup.
        function restoreSegments() {
            if (pending) pending.data.segments = pending.segments;
            pending = null;
        }
        player.listener.follow('create', function (event) {
            restoreSegments();
            var d = event && event.data, segments = d && d.segments;
            if (!segments || !Array.isArray(segments.skip) || !(segments.duration_ms > 0) || !d.timeline || !/(^|_)(tv|movie)_\d+$/.test(d.timeline.card) || d.tv || d.iptv || !inCinemaContext()) return;
            var copy = {}, length = segments.duration_ms / 1000;
            Object.keys(segments).forEach(function (key) { copy[key] = segments[key]; });
            copy.skip = segments.skip.filter(function (m) {
                var tag=m && skipKind(m);
                if (tag==='scene') return false;
                if (tag==='preview') return true;
                return !watchMarker(m, length);
            });
            pending = { data: d, segments: segments };
            d.segments = copy;
        });
        // Android returns ViMu results through Timeline.update, without video timeupdate.
        var external = null;
        player.listener.follow('external', function (data) {
            restoreSegments();
            external = null;
            var t = data && data.timeline;
            if (!t || !t.hash || !t.card || t.stop_recording || data.iptv || data.tv || !inCinemaContext()) return;
            var list = Array.isArray(data.playlist) ? data.playlist : [];
            rememberFiles(data, list);
            var entries = {};
            list.concat([data]).forEach(function (item) {
                var m = item && item.timeline;
                if (m && m.hash && m.card === t.card && !m.stop_recording) {
                    entries['h' + m.hash] = { season:m.season, episode:m.episode };
                }
            });
            var launch = external = {profile:watchKey(), key:t.card, entries:entries, card:data.card};
            try {companionStart(launch,data,list,function () {return launch===external;});} catch (ignore) {}
        });
        if (Lampa.Timeline && Lampa.Timeline.listener && Lampa.Timeline.listener.follow) {
            var applyProgress = function (event) {
                var e = event && event.data, x = external, r = e && e.road;
                if (!x || !r || x.profile !== watchKey() || (r.card && r.card !== x.key)) return;
                var m = x.entries['h' + e.hash];
                if (!m || (r.episode != null && +r.episode !== +m.episode) || (r.season != null && +r.season !== +m.season)) return;
                if ((r.time != null && !isFinite(+r.time)) || (r.duration != null && !isFinite(+r.duration)) ||
                    (r.percent != null && !isFinite(+r.percent))) return;
                var done = +r.percent >= 100 || reachedEnd(r.time, r.duration, r.percent);
                if (!done && !(+r.time > 0 && +r.duration > 0)) return;
                // Repeated Android callbacks for one position should not rebuild the home rows.
                var signature = JSON.stringify([e.hash, done, +r.time, +r.duration]);
                var now = Date.now();
                if (x.signature === signature && now >= x.received && now - x.received < 1500) return;
                x.signature = signature;
                x.received = now;
                var series = +m.episode > 0;
                var record = { season:m.season, episode:m.episode, done:done, at:Date.now() };
                if (!done) record.resume = {time:+r.time, duration:+r.duration};
                if (done && series) Object.keys(x.entries).some(function (key) {
                    var n = x.entries[key];
                    if (+n.season === +m.season && +n.episode === +m.episode + 1) {
                        record.next = n;
                        return true;
                    }
                });
                saveWatch(x.key, record);
                setCreditsCompleted(x.key, done && (!series || isFinalSeriesEpisode(x.card, m.season, m.episode)));
                externalRevision++;
                if (onExternalProgress) onExternalProgress();
            };
            Lampa.Timeline.listener.follow('update', applyProgress);
            function receiveCompanion() {
                var x=external;
                if (!x || !x.link || x.profile!==watchKey() || x.reading || (typeof document!=='undefined' && document.hidden)) return;
                x.reading=true;
                companionRequest({op:'read',id:x.link.id},function (r) {
                    x.reading=false;
                    if (!r || x!==external || x.profile!==watchKey()) return;
                    ['intro','recap'].forEach(function (kind) {
                        if (r.choice && typeof r.choice[kind]==='boolean') skipChoice(x.link,{type:kind},r.choice[kind]);
                    });
                    if (x.received || !(r.time>=1000 && r.duration>=r.time && r.duration<=86400000)) return;
                    applyProgress({data:{hash:x.hash,road:{card:x.key,time:r.time/1000,duration:r.duration/1000}}});
                });
            }
            if (typeof window!=='undefined' && window.addEventListener) {
                window.addEventListener('focus',receiveCompanion);
                window.addEventListener('pageshow',receiveCompanion);
                if (typeof document!=='undefined') document.addEventListener('visibilitychange',receiveCompanion);
            }
        }
        player.listener.follow('ready', restoreSegments);
        player.listener.follow('start', function (data) {
            external = null;
            finish();
            if (!data || data.iptv || data.tv || !inCinemaContext() || !data.timeline || data.timeline.stop_recording) return;
            rememberFiles(data, Lampa.PlayerPlaylist && Lampa.PlayerPlaylist.get && Lampa.PlayerPlaylist.get());
            var meta = data.timeline, match = String(meta.card).match(/(?:^|_)(movie|tv)_\d+$/);
            if (!match) return;
            var segments = pending && pending.data === data ? pending.segments : data.segments;
            var s = session = { threshold: watchedPercent(), minimum: minimumWatch(), delay: cinemaNumber('lc_next_delay', 10, [5, 10, 15, 20]), key: meta.card, profile: watchKey(), type: match[1], meta: meta, card: data.card, season: meta.season, episode: meta.episode, segments: segments, seen: [] };
            var stack = Lampa.Activity && Lampa.Activity.all ? Lampa.Activity.all() : [];
            for (var i = stack.length - 1; i >= 0 && !s.card; i--) {
                var card = stack[i] && (stack[i].card || stack[i].movie);
                var linked = card && Lampa.Timeline.link(card, s.season, s.episode);
                if (linked && linked.card === s.key) s.card = card;
            }
            s.smart=skipState();
            if (meta.time > 10 && meta.percent < watchedPercent() && Lampa.Storage.field && Lampa.Storage.field('player_timecode') !== 'again') {
                meta.time = Math.max(0, meta.time - 5);
            }
        });
        player.listener.follow('destroy', function () { restoreSegments(); finish(); });
        video.listener.follow('ended', function () { if (session && session.duration) { complete(session); dismiss(); } });
        video.listener.follow('timeupdate', function (event) {
            var s = session, duration = Number(event && event.duration), current = Number(event && event.current);
            if (!s || !isFinite(duration) || duration <= 0 || !isFinite(current) || current < 0 || s.meta.waiting_for_user || s.meta.stop_recording || s.profile !== watchKey()) return;
            var media = typeof video.video === 'function' && video.video();
            if (media && (media.seeking || Math.abs(media.currentTime - current) > 2)) return;
            var jumped=s.autoAt && (current<s.current-0.25 || current-s.current>2.5);
            s.current = current; s.duration = duration;
            if (!s.smart.started) {
                s.smart.started=true;
                skipLoad(s,function () {return session===s;});
            }
            skipUpdate(s,media);
            if (s.autoAt && (jumped || !s.smart.marks.some(function (m) {
                return m.trusted && m.type===s.intro.type && m.start===s.intro.start && m.end===s.intro.end;
            }))) {
                s.autoAt=0; s.intro=null; dismiss();
            }
            if (s.intro && (current<s.intro.start || current>=s.intro.end)) {dismiss();s.intro=null;s.autoAt=0;}
            if (s.intro && s.autoAt && popup && active()==='lc_watch') {
                var remaining=Math.max(0,Math.ceil(s.autoAt-current));
                if (remaining!==s.left) {
                    s.left=remaining;
                    popup.find('.lc-watch-count').text('Пропуск через '+remaining+' с · Назад — отменить');
                }
                if (!remaining) {
                    var automatic=s.intro;
                    s.intro=null; s.autoAt=0; dismiss();
                    if (current<automatic.end-1 && (!media || !media.paused)) video.to(automatic.end);
                }
            }
            if (!s.intro && s.smart.mode && typeof video.to==='function') {
                s.smart.marks.some(function (m) {
                    if (current<m.start || current>=m.end-1 || (m.type==='recap' && !s.smart.recap)) return false;
                    if (s.seen.indexOf(m.type)>=0) return false;
                    var label=m.type==='recap'?'Пропустить повтор':'Пропустить заставку';
                    if (m.source==='subs') label+=' · по субтитрам';
                    var auto=s.type==='tv' && !s.smart.waiting && m.trusted && (s.smart.mode===3 || (s.smart.mode===2 && skipChoice(s,m)));
                    s.autoAt=auto && m.end-current>5 ? current+4 : 0;
                    s.left=4;
                    if (!prompt(s,label,function () {
                        if (s.intro!==m || s.current<m.start || s.current>=m.end || (media && media.seeking)) return;
                        s.intro=null;s.autoAt=0;
                        if (s.type==='tv' && m.trusted && s.smart.mode===2) skipChoice(s,m,true);
                        video.to(m.end);
                    },null,m)) {s.autoAt=0;return false;}
                    s.intro=m;s.seen.push(m.type);return true;
                });
            }
            if (!s.started && current >= s.minimum && !s.done) {
                s.started = true;
                saveWatch(s.key, null);
                if (creditsCompleted()[s.key]) setCreditsCompleted(s.key, false);
            }
            var protectedScene=s.smart.protect && (s.smart.scene || s.smart.waiting);
            if (s.type === 'tv' && !s.smart.waiting && !s.offered && !s.done && (!s.tail || protectedScene) && current >= duration * s.threshold / 100) {
                var manual = nextInPlaylist(s);
                if (manual && prompt(s, 'Следующая серия', function () {
                    if (nextInPlaylist(s) === manual) { complete(s); Lampa.PlayerPlaylist.next(); }
                })) s.offered = true;
            }
            if (s.offered && !s.counting && current < duration * s.threshold / 100) {dismiss();s.offered=false;}
            if (protectedScene) {
                if (s.counting) {s.cancelled=true; s.counting=false; dismiss();}
                return;
            }
            if (!s.tail || current < +s.tail.start) {
                if (s.counting) { s.cancelled = true; dismiss(); }
                if (s.done && s.tail && current + 2 < +s.tail.start) {
                    s.done = false; saveWatch(s.key, null); setCreditsCompleted(s.key, false);
                }
                return;
            }
            complete(s);
            if (s.type !== 'tv' || s.cancelled) return;
            var next = nextInPlaylist(s);
            if (!next) { dismiss(); return; }
            function advance() {
                if (session === s && s.profile===watchKey() && !s.cancelled && !(s.smart.protect && s.smart.scene) && nextInPlaylist(s) === next) {
                    s.cancelled = true; dismiss(); Lampa.PlayerPlaylist.next();
                }
            }
            if (!s.counting) {
                if (!prompt(s, 'Смотреть сейчас', advance, next)) return;
                s.counting = true; s.since = current; s.target = next;
            }
            if (!popup || s.target !== next || active() !== 'lc_watch') { dismiss(); s.cancelled = true; return; }
            var left = Math.min(s.delay, Math.max(0, s.delay - (current - s.since)));
            popup.find('.lc-watch-count').text('Следующая серия через ' + Math.ceil(left) + ' с');
            popup.find('.lc-watch-ring circle').attr('stroke-dasharray', left * 100 / s.delay + ' 100');
            if (!left) setTimeout(advance, 0);
        });
    }
    function watchMarker(m, duration) {
        if (!m || !(+m.start >= 0 && +m.end > +m.start && +m.end <= duration + 2)) return '';
        if (+m.start >= Math.max(30, duration * .55) && +m.end >= duration - 15) return 'tail';
        return +m.start < duration * .45 && +m.end < duration * .55 ? 'intro' : '';
    }

    var showCache = {};
    function watchInfo(card, info, records, completed) {
        var link = Lampa.Timeline && Lampa.Timeline.link && Lampa.Timeline.link(card, 0, 0);
        var id = link && link.card, record = records[id], series = kind(card, 'movie') === 'tv';
        if (record && (record.hidden || (record.brief && !info.time && !info.progress))) return null;
        if (record && record.resume && (!info.updated || info.updated <= record.at)) {
            info.time = record.resume.time;
            info.duration = record.resume.duration;
            info.progress = Math.min(100, 100 * info.time / info.duration);
            if (series) { info.season = record.season; info.episode = record.episode; }
        }
        if (record && record.done && record.next && info.time < minimumWatch() && info.progress < 100 &&
            +record.next.season === +info.season && +record.next.episode === +info.episode) {
            return { season: info.season, episode: info.episode, progress: 0, time: 0, duration: 0, next: true };
        }
        if (record && record.done && (!info.updated || info.updated <= record.at + 2000)) {
            info.season = record.season; info.episode = record.episode; info.progress = 100;
        } else record = null;
        if (reachedEnd(info.time, info.duration, info.progress)) info.progress = 100;
        if (info.progress < 100 && info.time < minimumWatch() && (info.time || info.duration || info.updated)) return null;
        if (continueIsComplete(card, info, completed)) return null;
        if (!series || info.progress < 100) return info;
        var next = record && record.next || episodeAfter(showCache[id] && showCache[id].data || card, info);
        if (!next || next.waiting) return null;
        return { season: next.season, episode: next.episode, progress: 0, time: 0, duration: 0, next: true };
    }
    function openCard(card, type) {
        if (!card || !card.id) return;
        Lampa.Activity.push({ component: 'full', id: card.id, method: kind(card, type), source: card.source || 'tmdb', card: card, cinema_origin: true });
    }

    function openCollection(row) {
        Lampa.Activity.push({ component: ID, title: row.title, cinema_page: 'browse', cinema_path: row.path, cinema_type: row.type, cinema_masterpieces: !!row.masterpieces, page: 1 });
    }

    function styles() {
        if (document.getElementById('lampa-cinema-styles')) return;
        var css = '' +
            "@font-face{font-family:\"Cinema Inter Variable\";src:url(\"https://ivanesterenkko.github.io/lampa-cinema/assets/fonts/Inter-Variable.woff2\") format(\"woff2\");font-style:normal;font-weight:100 900;font-display:swap}" +
            "@font-face{font-family:\"Cinema Inter\";src:url(\"https://ivanesterenkko.github.io/lampa-cinema/assets/fonts/Inter-Regular.woff2\") format(\"woff2\");font-style:normal;font-weight:400;font-display:swap}" +
            "@font-face{font-family:\"Cinema Inter\";src:url(\"https://ivanesterenkko.github.io/lampa-cinema/assets/fonts/Inter-SemiBold.woff2\") format(\"woff2\");font-style:normal;font-weight:600;font-display:swap}" +
            "@font-face{font-family:\"Cinema Inter\";src:url(\"https://ivanesterenkko.github.io/lampa-cinema/assets/fonts/Inter-Bold.woff2\") format(\"woff2\");font-style:normal;font-weight:700;font-display:swap}" +
            "body.lc-shell-active .head{display:none!important}" +
            "body.lc-shell-active .wrap__content{padding-top:0!important}" +
            "body.lc-detail-active .full-start-new__title{letter-spacing:-.03em}" +
            "body.lc-detail-active .full-start-new__button{border-radius:.65em}" +
            ".lampa-cinema-menu .menu__ico svg{width:1.55em;height:1.55em}" +
            ".lc{color:#fff;background:#090a0d;min-height:100%;padding-bottom:4em;overflow:hidden}" +
            ".lc *{box-sizing:border-box}" +
            ".lc-nav{position:relative;z-index:3;display:flex;align-items:center;gap:.45em;padding:1.15em 3.2em .5em;background:#090a0d}" +
            ".lc-brand{font-weight:750;letter-spacing:-.03em;font-size:1.28em;margin-right:2.1em}" +
            ".lc-nav__item{padding:.62em 1em;color:rgba(255,255,255,.7);font-weight:650;border-radius:.6em}" +
            ".lc-nav__item.focus{background:#fff;color:#111}" +
            ".lc-nav__item.is-current:not(.focus){color:#fff;background:rgba(255,255,255,.12)}" +
            ".lc-hero{height:28em;position:relative;background:#161a22;overflow:hidden}" +
            ".lc-hero__image{position:absolute;top:0;right:0;bottom:0;left:0;background-size:cover;background-position:center 25%;opacity:.85;transition:opacity .25s ease}" +
            ".lc-hero__shade{position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(90deg,rgba(8,9,13,.97) 0%,rgba(8,9,13,.79) 35%,rgba(8,9,13,.10) 78%),linear-gradient(0deg,#090a0d 0%,transparent 42%)}" +
            ".lc-hero__content{position:absolute;left:3.2em;bottom:2.6em;width:51%;max-width:45em}" +
            ".lc-eyebrow{font-size:.77em;font-weight:700;letter-spacing:.23em;color:rgba(255,255,255,.7);margin-bottom:1em}" +
            ".lc-title{font-size:3em;font-weight:700;line-height:1.05;letter-spacing:-.03em;max-height:2.1em;overflow:hidden}" +
            ".lc-meta{margin-top:.7em;font-size:1em;color:rgba(255,255,255,.75)}" +
            ".lc-description{font-size:1em;line-height:1.45;color:rgba(255,255,255,.76);max-height:4.35em;overflow:hidden;margin-top:.85em}" +
            ".lc-button{display:inline-block;margin-top:1.3em;padding:.75em 1.25em;border-radius:.65em;background:rgba(255,255,255,.19);font-weight:700}" +
            ".lc-button.focus{background:#fff;color:#111;box-shadow:0 0 0 .15em rgba(255,255,255,.6)}" +
            ".lc-hero__pagination{position:absolute;right:3.2em;bottom:2.6em;display:flex;align-items:center;gap:.42em;color:rgba(255,255,255,.8);font-size:.9em}" +
            ".lc-dot{width:.42em;height:.42em;border-radius:50%;background:rgba(255,255,255,.38)}" +
            ".lc-dot.active{background:#fff}" +
            ".lc-content{position:relative;margin-top:-.1em;padding:0 0 0 3.2em}" +
            ".lc-row{margin:0 0 1.5em}" +
            ".lc-row__title{font-size:1.36em;font-weight:700;letter-spacing:-.015em;margin:0 0 .65em}" +
            ".lc-strip{overflow:hidden;padding:.55em .65em 1em;white-space:nowrap;scroll-behavior:auto}" +
            ".lc-card{display:inline-block;vertical-align:top;white-space:normal;width:10.1em;margin-right:.95em;position:relative;transition:transform .16s ease;transform-origin:center center}" +
            ".lc-poster{position:relative;width:100%;height:15.15em;border-radius:.6em;overflow:hidden;background:#20232b;box-shadow:0 .4em 1.3em rgba(0,0,0,.25);border:.12em solid transparent}" +
            ".lc-poster img{display:block;width:100%;height:100%;object-fit:cover}" +
            ".lc-card.focus{transform:scale(1.055);z-index:2}" +
            ".lc-card.focus .lc-poster{border-color:white;box-shadow:0 0 0 .12em white,0 .7em 1.5em rgba(0,0,0,.5)}" +
            ".lc-card__title{font-size:.9em;font-weight:600;line-height:1.3;margin-top:.55em;max-height:2.6em;overflow:hidden}" +
            ".lc-card__meta{font-size:.75em;color:rgba(255,255,255,.55);margin-top:.3em}" +
            ".lc-message{box-sizing:border-box;max-width:42em;margin:1.5em 3.2em 2em 0;padding:1.35em 1.55em;border-radius:1.3em;border:1px solid rgba(208,230,255,.24);background:linear-gradient(140deg,rgba(66,86,118,.5),rgba(21,29,48,.84));box-shadow:inset 0 1px rgba(235,245,255,.13),0 .6em 1.8em #03091233;color:#edf4ff;font-size:1.05em;line-height:1.45}" +
            ".lc-message .lc-retry{margin:1em .4em 0 0}" +
            ".lc-message:empty{display:none}" +
            ".lc-card--wide{width:17em}" +
            ".lc-card--wide .lc-poster{height:9.6em}" +
            ".lc-card--wide .lc-card__title{font-size:.92em}" +
            ".lc-card--continue{width:18em}" +
            ".lc-card--continue .lc-poster{height:10.1em}" +
            ".lc-progress{height:.22em;background:rgba(255,255,255,.35);position:absolute;bottom:0;left:0;right:0}" +
            ".lc-progress span{display:block;height:100%;background:#fff}" +
            ".lc-more{display:flex;align-items:center;justify-content:center;text-align:center;padding:1em;font-size:1em;font-weight:700;color:rgba(255,255,255,.8)}" +
            ".lc-card.focus .lc-more{color:white}" +
            ".lc-retry{display:inline-block;padding:.8em 1.2em;margin-top:1.3em;background:#343840;border-radius:.6em;color:white}" +
            ".lc-retry.focus{background:white;color:#111}" +
            ".lc-hidden{display:none!important}" +
            ".lc-page-title{font-size:2.4em;font-weight:700;letter-spacing:-.03em;margin:1.1em 0 .45em}" +
            ".lc-subtitle{color:#c2d0e5;margin:0 3.2em 1.35em 0;line-height:1.4}" +
            ".lc-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:1.3em .95em;padding:.5em 3.2em 2em 0}" +
            ".lc-grid .lc-card{width:100%;margin:0}" +
            ".lc-grid .lc-poster{height:0;padding-top:150%}" +
            ".lc-grid .lc-poster img{position:absolute;top:0;left:0}" +
            ".lc-choice{display:flex;align-items:center;justify-content:center;text-align:center;height:5.5em;padding:1em;border-radius:.7em;background:linear-gradient(135deg,#313c55,#171923);font-weight:700}" +
            ".lc-choice:nth-child(4n+2){background:linear-gradient(135deg,#603d56,#191722)}" +
            ".lc-choice:nth-child(4n+3){background:linear-gradient(135deg,#5b4b37,#1a1a1c)}" +
            ".lc-choice.focus{outline:.16em solid white;transform:scale(1.035)}" +
            ".lc-tools{display:flex;gap:.7em;flex-wrap:wrap;margin:0 3em 1em 0}" +
            ".lc-tool{padding:.75em 1em;background:#252830;border-radius:.6em;font-weight:650}" +
            ".lc-tool.focus{background:white;color:#111}" +
            ".lc-grid-more{width:100%;margin-bottom:2em}" +
            ".lc-attribution{padding:2em 3.2em;font-size:.7em;color:#888}" +
            "@media screen and (max-width:800px){.lc-nav{padding-left:1.5em;gap:0}" +
            ".lc-brand{margin-right:.5em}" +
            ".lc-nav__item{padding:.6em}" +
            ".lc-hero{height:24em}" +
            ".lc-hero__content{left:1.5em;width:75%}" +
            ".lc-title{font-size:2.3em}" +
            ".lc-content{padding-left:1.5em}" +
            ".lc-card{width:8em}" +
            ".lc-poster{height:12em}" +
            ".lc-card--wide,.lc-card--continue{width:14em}" +
            ".lc-card--wide .lc-poster,.lc-card--continue .lc-poster{height:7.9em}" +
            "}" +
            "@media (prefers-reduced-motion:reduce){.lc-card,.lc-hero__image{transition:none}" +
            "}" +
            ".lc{position:relative;padding-bottom:1em}" +
            ".lc-nav{position:absolute;top:1.15em;left:50%;z-index:5;transform:translateX(-50%);width:max-content;max-width:96%;padding:.3em;gap:.12em;border:1px solid rgba(255,255,255,.17);border-radius:3em;background:rgba(22,24,31,.94);box-shadow:0 .7em 2.2em rgba(0,0,0,.38);white-space:nowrap}" +
            ".lc-brand{font-size:1.08em;margin:0 .7em 0 .85em}" +
            ".lc-nav__item{padding:.68em .9em;border-radius:2.5em;font-size:.95em;color:rgba(255,255,255,.78)}" +
            ".lc-nav__item.focus{background:#fff;color:#111;box-shadow:0 .18em .8em rgba(0,0,0,.3)}" +
            ".lc-nav__item.is-current:not(.focus){background:rgba(255,255,255,.18);color:#fff}" +
            ".lc-hero{height:33em}" +
            ".lc-hero__shade{background:linear-gradient(90deg,rgba(8,9,13,.95) 0%,rgba(8,9,13,.72) 36%,rgba(8,9,13,.05) 80%),linear-gradient(0deg,#090a0d 0%,transparent 40%),linear-gradient(180deg,rgba(7,8,12,.3),transparent 30%)}" +
            ".lc-inner .lc-content{padding-top:6em}" +
            ".lc-inner .lc-page-title{margin-top:0}" +
            ".lc-button,.lc-tool,.lc-retry{border:1px solid rgba(255,255,255,.13);background:rgba(55,58,68,.75);border-radius:1em}" +
            ".lc-button.focus,.lc-tool.focus,.lc-retry.focus{background:#fff;color:#111}" +
            ".lc-choice{border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 1px rgba(255,255,255,.08)}" +
            "body.lc-theme-active .settings__content,body.lc-theme-active .selectbox__content,body.lc-theme-active .modal__content,body.lc-theme-active .settings-input__content{background:rgba(28,30,37,.97);border:1px solid rgba(255,255,255,.12);box-shadow:0 0 3em rgba(0,0,0,.4)}" +
            "body.lc-theme-active .settings__title,body.lc-theme-active .selectbox__title,body.lc-theme-active .modal__title{font-weight:650;letter-spacing:-.025em}" +
            "body.lc-theme-active .settings-folder.focus,body.lc-theme-active .settings-param.focus,body.lc-theme-active .selectbox-item.focus,body.lc-theme-active .selectbox__text.selector.focus{background:#fff;color:#17181d;border-radius:.75em}" +
            "body.lc-theme-active .modal__button{border-radius:1em}" +
            "body.lc-theme-active .modal__button.focus{background:#fff;color:#111}" +
            "body.lc-theme-active .settings__content,body.lc-theme-active .selectbox__content{border-top-left-radius:1.3em;border-bottom-left-radius:1.3em;overflow:hidden}" +
            "body.lc-theme-active .torrent-item{background:rgba(38,40,49,.8);border:1px solid rgba(255,255,255,.1);border-radius:.9em}" +
            "body.lc-theme-active .torrent-item.focus::after{border-radius:1.2em}" +
            "body.lc-theme-active:not(.lc-shell-active) .head{background:transparent}" +
            "body.lc-theme-active:not(.lc-shell-active) .head__body{margin:.25em 1.5em;padding:.35em 1.2em;border:1px solid rgba(255,255,255,.15);border-radius:3em;background:rgba(20,21,28,.94);box-shadow:0 .4em 1.8em rgba(0,0,0,.25)}" +
            "body.lc-detail-active .full-start-new__body{padding:1.8em;border:1px solid rgba(255,255,255,.13);border-radius:1.6em;background:rgba(17,19,25,.75);box-shadow:0 1em 3em rgba(0,0,0,.25)}" +
            "body.lc-detail-active .full-start-new__title,body.lc-detail-active .full-start__title{letter-spacing:-.04em}" +
            "body.lc-detail-active .full-start__button{border:1px solid rgba(255,255,255,.18);border-radius:1em;background:rgba(255,255,255,.13)}" +
            "body.lc-detail-active .full-start__button.focus{background:white;color:#111}" +
            "body.lc-detail-active .full-start-new__poster,body.lc-detail-active .full-start-new__img{border-radius:1em}" +
            "@supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){.lc-nav{-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);background:rgba(22,24,31,.77)}" +
            "body.lc-theme-active .settings__content,body.lc-theme-active .selectbox__content,body.lc-theme-active .modal__content{-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);background:rgba(28,30,37,.9)}" +
            "}" +
            "body.lc-reduce-blur .lc-nav,body.lc-reduce-blur .settings__content,body.lc-reduce-blur .selectbox__content,body.lc-reduce-blur .modal__content{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:rgba(24,26,33,.98)!important}" +
            "@media screen and (max-width:800px){.lc-nav{padding:.25em;gap:0;max-width:98%}" +
            ".lc-brand{margin:0 .4em 0 .65em}" +
            ".lc-nav__item{padding:.65em .55em;font-size:.87em}" +
            ".lc-hero{height:28em}" +
            ".lc-inner .lc-content{padding-top:5em}" +
            "body.lc-detail-active .full-start-new__body{padding:1em}" +
            "}" +
            ".lc-nav{justify-content:center;align-items:center;padding:.3em .42em}" +
            ".lc-nav__item{display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.2;min-height:2.8em}" +
            ".lc-nav__item[data-page=\"settings\"]{min-width:3em}" +
            ".lc-category-grid{grid-template-columns:repeat(5,minmax(0,1fr));gap:1.2em}" +
            ".lc-category-grid.lc-cols-3{grid-template-columns:repeat(3,minmax(0,1fr))}" +
            ".lc-category-grid.lc-cols-4{grid-template-columns:repeat(4,minmax(0,1fr))}" +
            ".lc-category-grid.lc-cols-6{grid-template-columns:repeat(6,minmax(0,1fr))}" +
            ".lc-category-grid .lc-choice{position:relative;display:flex;align-items:flex-end;justify-content:flex-start;text-align:left;height:9em;padding:1.05em;overflow:hidden;border-radius:1.15em;background-color:#222b3c;background-size:cover;background-position:center;border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px rgba(255,255,255,.13),0 .6em 1.4em rgba(0,0,0,.2);transition:transform .18s ease,box-shadow .18s ease}" +
            ".lc-category-grid .lc-choice:before{content:\"\";position:absolute;inset:0;background:linear-gradient(90deg,rgba(8,10,16,.78),rgba(8,10,16,.18)),linear-gradient(0deg,rgba(8,10,16,.83),transparent 82%)}" +
            ".lc-choice__label{position:relative;z-index:1;display:flex;align-items:center;gap:.65em;font-size:1.08em;text-shadow:0 1px 5px #000}" +
            ".lc-choice__icon{display:flex;align-items:center;justify-content:center;width:2.35em;height:2.35em;border:1px solid rgba(255,255,255,.28);background:rgba(255,255,255,.16);border-radius:.7em}" +
            ".lc-choice__icon svg{width:1.25em;height:1.25em;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}" +
            ".lc-choice--lgbt .lc-choice__icon{background:linear-gradient(135deg,rgba(228,95,101,.66),rgba(153,101,197,.66),rgba(81,154,200,.66))}" +
            ".lc-category-grid .lc-choice.focus{outline:.16em solid white;outline-offset:.05em;transform:scale(1.035);z-index:1;box-shadow:0 0 0 .15em rgba(255,255,255,.18),0 .8em 2em rgba(0,0,0,.4)}" +
            "body.lc-headless .head{display:none!important}" +
            "body.lc-headless .wrap__content{padding-top:0!important}" +
            "body.lc-theme-active.selectbox--open .selectbox:not(.selectbox--fullsize) .selectbox__layer{background:rgba(0,0,0,.48)}" +
            "body.lc-theme-active.selectbox--open .selectbox:not(.selectbox--fullsize) .selectbox__content{top:50%;left:50%;width:35em;max-width:88vw;height:auto!important;max-height:82vh;transform:translate(-50%,-50%)!important;border-radius:1.5em;overflow:hidden}" +
            "body.lc-theme-active .selectbox:not(.selectbox--fullsize) .selectbox__head{padding:1.6em 1.7em .5em}" +
            "body.lc-theme-active .selectbox:not(.selectbox--fullsize) .selectbox__title{font-size:1.7em}" +
            "body.lc-theme-active .selectbox:not(.selectbox--fullsize) .selectbox__body{height:auto!important;max-height:64vh!important;overflow:hidden}" +
            "body.lc-theme-active .selectbox:not(.selectbox--fullsize) .scroll__content{padding:.5em .8em 1em;max-height:64vh;overflow:hidden}" +
            "body.lc-theme-active .selectbox:not(.selectbox--fullsize) .selectbox-item{padding:1em 1.2em;margin:.2em 0;border-radius:.9em}" +
            "body.lc-theme-active .selectbox:not(.selectbox--fullsize) .selectbox-item__title{font-size:1.1em}" +
            "body.lc-glass-low .lc-nav,body.lc-glass-low .selectbox__content,body.lc-glass-low .settings__content,body.lc-glass-low .modal__content,body.lc-glass-low .full-start-new__body{background:rgba(22,24,31,.96)!important}" +
            "body.lc-glass-high .lc-nav,body.lc-glass-high .selectbox__content,body.lc-glass-high .settings__content,body.lc-glass-high .modal__content,body.lc-glass-high .full-start-new__body{background:rgba(22,24,31,.66)!important}" +
            "body.lc-reduce-blur.lc-theme-active .lc-nav,body.lc-reduce-blur.lc-theme-active .selectbox__content,body.lc-reduce-blur.lc-theme-active .settings__content,body.lc-reduce-blur.lc-theme-active .modal__content{background:rgba(24,26,33,.98)!important}" +
            ".lc-category-grid .lc-choice{height:8em;align-items:flex-end;background:radial-gradient(ellipse at 10% 0%,rgba(130,152,196,.28),transparent 65%),linear-gradient(145deg,#283044,#161a25);border-color:rgba(255,255,255,.15)}" +
            ".lc-category-grid .lc-choice:nth-child(4n+2){background:radial-gradient(ellipse at 10% 0%,rgba(192,134,173,.3),transparent 65%),linear-gradient(145deg,#3b293c,#1c1926)}" +
            ".lc-category-grid .lc-choice:nth-child(4n+3){background:radial-gradient(ellipse at 10% 0%,rgba(194,174,128,.25),transparent 65%),linear-gradient(145deg,#393127,#1e1c20)}" +
            ".lc-category-grid .lc-choice:before{top:0;right:0;bottom:0;left:0;background:linear-gradient(145deg,rgba(255,255,255,.07),transparent 35%,rgba(0,0,0,.2))}" +
            ".lc-choice__label{min-width:0;width:100%;font-size:1.25em;line-height:1.12;letter-spacing:-.02em;overflow-wrap:anywhere;word-break:break-word}" +
            ".lc-category-grid .lc-choice--lgbt{background:radial-gradient(ellipse at 12% 0%,rgba(214,124,145,.29),transparent 60%),linear-gradient(125deg,#47313f,#343046,#253a49)}" +
            "@media (prefers-reduced-motion:reduce){.lc-category-grid .lc-choice{transition:none}" +
            "}" +
            ".lc-category-grid .lc-choice,.lc-category-grid .lc-choice:nth-child(n),.lc-category-grid .lc-choice--lgbt{height:7em;justify-content:center;align-items:center;text-align:center;border-radius:1.25em;background:linear-gradient(145deg,rgba(100,109,134,.30),rgba(44,48,61,.54));border:1px solid rgba(255,255,255,.18);box-shadow:inset 0 1px rgba(255,255,255,.13),0 .5em 1.4em rgba(0,0,0,.2)}" +
            ".lc-choice__label{justify-content:center;text-align:center;font-size:1.58em;font-weight:700;letter-spacing:-.025em;text-shadow:0 2px 8px rgba(0,0,0,.4)}" +
            ".lc-category-grid .lc-choice.focus{background:linear-gradient(145deg,rgba(170,183,210,.58),rgba(74,82,103,.74));outline:.15em solid white;transform:scale(1.035)}" +
            ".lc-kind{position:absolute;top:.55em;left:.55em;z-index:1;padding:.35em .6em;border:1px solid rgba(255,255,255,.28);border-radius:.7em;background:rgba(15,18,24,.75);color:white;font-size:.7em;font-weight:700;line-height:1;text-shadow:0 1px 3px #000}" +
            ".lc-kind{-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}" +
            "body.lc-theme-active .selectbox__layer,body.lc-theme-active .settings__layer,body.lc-theme-active .modal{background:rgba(0,0,0,.48);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}" +
            "body.lc-reduce-blur .selectbox__layer,body.lc-reduce-blur .settings__layer,body.lc-reduce-blur .modal,body.lc-reduce-blur .lc-kind{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
            ".lc-search-bar{display:flex;gap:.6em;margin:1.2em 0;align-items:stretch}" +
            ".lc-search-input{flex:1;min-width:0;background:rgba(255,255,255,.09);border:1px solid rgba(255,255,255,.2);border-radius:.85em;color:#fff;padding:.7em 1em;font-size:1.35em;outline:none}" +
            ".lc-search-input.focus,.lc-search-input:focus{border-color:white;box-shadow:0 0 0 2px rgba(255,255,255,.5)}" +
            ".lc-search-keyboard{max-width:57em;margin-bottom:1.4em}" +
            ".lc-search-keyrow{display:flex;gap:.38em;margin:.38em 0}" +
            ".lc-search-key{flex:1;min-width:0;display:flex;justify-content:center;align-items:center;min-height:2.55em;border-radius:.65em;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.10);font-size:1.15em;font-weight:600;cursor:pointer}" +
            ".lc-search-key--action{font-size:.85em;min-height:3.3em;padding:0 .55em}" +
            ".lc-search-key--wide{flex:3}" +
            ".lc-search-key.focus,.lc-search-key:hover{background:#f5f6fa;color:#101116;transform:scale(1.05);box-shadow:0 .3em 1em rgba(0,0,0,.35)}" +
            ".lc-search-history{margin:.5em 0 1.4em}" +
            ".lc-search-history__title,.lc-search-status{color:rgba(255,255,255,.66);margin:.7em 0}" +
            ".lc-search-history__row{display:flex;flex-wrap:wrap;gap:.5em}" +
            ".lc-history-item{padding:.65em 1em;border-radius:2em;border:1px solid rgba(255,255,255,.16);background:rgba(255,255,255,.08);cursor:pointer}" +
            ".lc-history-item.focus{background:#fff;color:#161820}" +
            ".lc-search-privacy{max-width:60em;font-size:.72em;line-height:1.5;color:rgba(255,255,255,.55);margin:1em 0}" +
            ".lc-search-results .lc-grid{margin-top:1em}" +
            ".lc-search-keyboard{max-width:47em}" +
            ".lc-search-keyrow{display:grid;grid-template-columns:repeat(7,minmax(0,1fr)) minmax(4em,1.35fr);gap:.25em;margin:.18em 0}" +
            ".lc-search-key{min-height:2.3em;border:1px solid transparent;background:transparent;border-radius:.55em;font-size:1.3em;font-weight:500;box-shadow:none}" +
            ".lc-search-key--side{font-size:.9em;color:rgba(255,255,255,.85)}" +
            ".lc-search-key--side svg{width:1.45em;height:1.45em;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}" +
            ".lc-search-keyrow--actions{display:flex;gap:.65em;margin-top:.7em}" +
            ".lc-search-keyrow--actions .lc-search-key{flex:1;min-height:3.2em;padding:0 .6em;border:1px solid rgba(255,255,255,.15);background:rgba(255,255,255,.12);font-size:.88em;font-weight:650}" +
            ".lc-search-key.focus,.lc-search-key:hover{border-color:rgba(255,255,255,.85);background:#f5f6fa;color:#101116;box-shadow:0 .25em 1em rgba(255,255,255,.16);transform:scale(1.05)}" +
            ".lc-search-keyboard{max-width:50em}" +
            ".lc-search-key{font-size:1.65em;min-height:2.1em}" +
            ".lc-search-key--side{font-size:1.05em}" +
            ".lc-search-keyrow--actions .lc-search-key{font-size:1.05em}" +
            ".lc-category-grid .lc-choice__label{font-size:1.7em}" +
            "@media screen and (max-width:800px){.lc-category-grid .lc-choice__label{font-size:1.45em}" +
            ".lc-category-grid .lc-choice{height:6em}" +
            "}" +
            ".lc-search-layout{display:grid;grid-template-columns:minmax(19em,34%) minmax(0,1fr);gap:3em;align-items:start;padding:0 3.2em 3em 0}" +
            ".lc-search-panel{min-width:0;padding:1.4em;border:1px solid rgba(255,255,255,.13);border-radius:1.5em;background:linear-gradient(145deg,rgba(56,60,74,.68),rgba(22,24,31,.85));box-shadow:inset 0 1px rgba(255,255,255,.12),0 1em 2.5em rgba(0,0,0,.2)}" +
            ".lc-search-bar{margin:0 0 .9em}" +
            ".lc-search-input{font-size:1.05em;padding:.7em .8em;border-color:rgba(255,255,255,.1);background:rgba(255,255,255,.055)}" +
            ".lc-search-keyboard{max-width:none;margin-bottom:.65em}" +
            ".lc-search-keyrow{gap:.15em;margin:.1em 0}" +
            ".lc-search-key{font-size:1.12em;min-height:2em}" +
            ".lc-search-key--side{font-size:.76em;min-height:2.9em}" +
            ".lc-search-keyrow--actions{gap:.35em;margin-top:.5em}" +
            ".lc-search-keyrow--actions .lc-search-key{font-size:.78em;min-height:3em;border-radius:.75em;background:rgba(255,255,255,.09)}" +
            ".lc-search-history{margin:.8em 0 0}" +
            ".lc-search-privacy{font-size:.65em;margin:1.2em 0 0}" +
            ".lc-search-main{min-width:0}" +
            ".lc-search-status{margin:.2em 0 1em;font-size:1.1em;color:#d4e2f6}" +
            ".lc-search-input::-webkit-input-placeholder{color:#c2d0e5;opacity:1}" +
            ".lc-search-input::placeholder{color:#c2d0e5;opacity:1}" +
            ".lc-search-results .lc-grid{grid-template-columns:repeat(3,minmax(0,1fr));gap:1.5em 1em;padding:0;margin:0 0 2em}" +
            ".lc-search-panel{-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}" +
            "body.lc-reduce-blur .lc-search-panel{-webkit-backdrop-filter:none;backdrop-filter:none;background:#20232b}" +
            ".lc-nav,.lc-tool,.lc-button,.lc-choice,.lc-retry,.lc-search-key,.lc-history-item{transition:background .18s ease,transform .18s ease,box-shadow .18s ease,border-color .18s ease}" +
            ".lc-tool,.lc-button,.lc-retry,.lc-search-keyrow--actions .lc-search-key{box-shadow:inset 0 1px rgba(255,255,255,.1)}" +
            ".lc-grid .lc-card,.lc-strip .lc-card{transition:transform .2s ease,filter .2s ease}" +
            ".lc-grid .lc-card.focus,.lc-strip .lc-card.focus{transform:scale(1.035)}" +
            ".lc-editor-layer{position:fixed;inset:0;z-index:110;display:flex;align-items:center;justify-content:center;padding:2em;background:rgba(2,3,6,.58);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}" +
            ".lc-editor-panel{width:42em;max-width:92vw;max-height:88vh;display:flex;flex-direction:column;border:1px solid rgba(255,255,255,.19);border-radius:1.7em;background:linear-gradient(145deg,rgba(42,45,56,.96),rgba(19,21,28,.97));box-shadow:inset 0 1px rgba(255,255,255,.12),0 1.8em 5em rgba(0,0,0,.5);overflow:hidden}" +
            ".lc-editor-head{padding:1.7em 1.8em .8em}" +
            ".lc-editor-title{font-size:1.8em;font-weight:700;letter-spacing:-.03em}" +
            ".lc-editor-hint{margin-top:.45em;color:rgba(255,255,255,.58);font-size:.8em;line-height:1.4}" +
            ".lc-editor-scroll{min-height:0;overflow:hidden;padding:.25em 1.1em 1.2em}" +
            ".lc-editor-row{display:flex;align-items:center;gap:.45em;min-height:3.55em;padding:.35em .45em .35em 1em;border-radius:1em}" +
            ".lc-editor-row:nth-child(even){background:rgba(255,255,255,.045)}" +
            ".lc-editor-name{flex:1;min-width:0;font-size:1.05em;line-height:1.3}" +
            ".lc-editor-row.is-hidden .lc-editor-name{color:rgba(255,255,255,.46)}" +
            ".lc-editor-control{width:2.7em;height:2.7em;flex:none;display:flex;align-items:center;justify-content:center;border:1px solid transparent;border-radius:.75em;background:rgba(255,255,255,.055);font-size:1em;font-weight:650;cursor:pointer}" +
            ".lc-editor-control.is-disabled{opacity:.3;pointer-events:none}" +
            ".lc-editor-control.focus,.lc-editor-control:hover{background:#f5f6fa;color:#15161c;box-shadow:0 .25em .8em rgba(0,0,0,.25)}" +
            ".lc-editor-control svg{width:1.2em;height:1.2em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
            "body.lc-reduce-blur .lc-editor-layer{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(0,0,0,.78)}" +
            ".lc-editor-layer{top:0;right:0;bottom:0;left:0}" +
            ".lc-editor-scroll{height:60vh;max-height:30em}" +
            ".lc-editor-scroll>.scroll{height:100%}" +
            ".lc-search-bar{margin-bottom:.75em}" +
            ".lc-search-input{padding:.48em .7em;border-radius:.72em;background:rgba(255,255,255,.035);border-color:rgba(255,255,255,.1)}" +
            ".lc-search-keyrow--actions .lc-search-key{min-height:2.35em;font-weight:600;border-radius:.65em;background:rgba(255,255,255,.07)}" +
            ".lc-search-keyrow--actions .lc-search-key.focus,.lc-search-keyrow--actions .lc-search-key:hover{background:#f5f6fa;color:#101116}" +
            ".lc-rating{position:absolute;top:.55em;right:.55em;z-index:1;min-width:2.4em;padding:.35em .55em;text-align:center;border:1px solid rgba(255,255,255,.3);border-radius:.7em;color:#fff;font-size:.7em;font-weight:700;line-height:1;text-shadow:0 1px 3px rgba(0,0,0,.7);box-shadow:inset 0 1px rgba(255,255,255,.15),0 .2em .6em rgba(0,0,0,.3)}" +
            ".lc-rating--high{background:linear-gradient(135deg,rgba(49,135,102,.9),rgba(17,69,67,.94))}" +
            ".lc-rating--mid{background:linear-gradient(135deg,rgba(161,124,57,.92),rgba(89,59,38,.96))}" +
            ".lc-rating--low{background:linear-gradient(135deg,rgba(153,81,91,.92),rgba(82,40,55,.96))}" +
            "body.lc-theme-active,.lc,.lc-editor-layer,.lc-home-wait{font-family:-apple-system,BlinkMacSystemFont,\"Cinema Inter\",Roboto,\"Segoe UI\",Arial,sans-serif}" +
            ".lc input,.lc button,.lc-editor-layer button{font-family:inherit}" +
            ".lc-title{font-weight:700;letter-spacing:-.035em;line-height:1.1;max-height:2.2em}" +
            ".lc-page-title,.lc-editor-title{font-weight:700;letter-spacing:-.035em;line-height:1.12}" +
            ".lc-row__title,.lc-category-grid .lc-choice__label{font-weight:600;letter-spacing:-.02em}" +
            ".lc-card__title{font-weight:600;line-height:1.35;max-height:2.7em}" +
            ".lc-nav__item{font-weight:600;letter-spacing:-.01em}" +
            ".lc-editor-name{line-height:1.4}" +
            ".lc-kind,.lc-rating{font-weight:600;letter-spacing:0}" +
            ".lc-rec-reason{font-size:.76em;line-height:1.4;color:rgba(255,255,255,.62);margin-top:.4em}" +
            ".lc-rec-hint{max-width:65em;margin:0 3em 1.2em 0;color:rgba(255,255,255,.58);font-size:.8em;line-height:1.45}" +
            "body.lc-theme-active .torrent-file,body.lc-theme-active .torrent-serial,body.lc-theme-active .online{border:1px solid rgba(255,255,255,.12);border-radius:1em;background:linear-gradient(145deg,rgba(56,60,74,.68),rgba(22,24,31,.85));box-shadow:inset 0 1px rgba(255,255,255,.08)}" +
            "body.lc-theme-active .torrent-file.focus,body.lc-theme-active .torrent-serial.focus,body.lc-theme-active .online.focus{background:#f5f6fa;color:#17181d}" +
            "body.lc-theme-active .torrent-filter{border-radius:1em}" +
            "body.lc-theme-active .torrent-item{margin-bottom:.55em;box-shadow:inset 0 1px rgba(255,255,255,.07)}" +
            "body.lc-theme-active .settings-folder,body.lc-theme-active .settings-param{border:1px solid rgba(255,255,255,.07);border-radius:1em;background:rgba(255,255,255,.035);margin:.35em 0;box-shadow:inset 0 1px rgba(255,255,255,.04)}" +
            "body.lc-theme-active .settings-folder.focus,body.lc-theme-active .settings-param.focus{background:#fff;color:#17181d}" +
            "body.lc-theme-active .settings-folder.focus .settings-folder__icon{filter:brightness(0)}" +
            "body.lc-theme-active .torrent-file.focus,body.lc-theme-active .torrent-serial.focus,body.lc-theme-active .online.focus{background:linear-gradient(145deg,rgba(56,60,74,.95),rgba(22,24,31,.98));color:#fff;box-shadow:0 0 0 .15em #fff}" +
            "body.lc-torrent-active .explorer__card{padding-right:1em}" +
            "body.lc-torrent-active .explorer-card{padding:1.15em;border:1px solid rgba(255,255,255,.12);border-radius:1.25em;background:linear-gradient(150deg,rgba(61,65,77,.55),rgba(19,22,29,.72));box-shadow:inset 0 1px rgba(255,255,255,.1),0 .6em 1.8em rgba(0,0,0,.18)}" +
            "body.lc-torrent-active .explorer-card__head-img,body.lc-torrent-active .explorer-card__head-img img{border-radius:.7em}" +
            "body.lc-torrent-active .explorer-card__title{letter-spacing:-.025em;font-weight:650}" +
            "body.lc-torrent-active .explorer-card__descr{color:rgba(255,255,255,.7);line-height:1.45}" +
            "body.lc-torrent-active .explorer__files .torrent-filter .simple-button{border:1px solid rgba(255,255,255,.14);border-radius:1.1em;background:rgba(48,52,63,.68);box-shadow:inset 0 1px rgba(255,255,255,.07)}" +
            "body.lc-torrent-active .explorer__files .torrent-filter .simple-button.focus{background:#fff;color:#14161b}" +
            "body.lc-torrent-active .torrent-item{padding:1.15em 1.3em;background:linear-gradient(145deg,rgba(59,63,76,.72),rgba(23,26,34,.86));border-color:rgba(255,255,255,.14);border-radius:1em;box-shadow:inset 0 1px rgba(255,255,255,.1),0 .5em 1.4em rgba(0,0,0,.16)}" +
            "body.lc-torrent-active .torrent-item__title{word-break:normal;overflow-wrap:anywhere;line-height:1.35;letter-spacing:-.01em}" +
            "body.lc-torrent-active .torrent-item__details{margin-top:.8em;color:rgba(255,255,255,.68)}" +
            "body.lc-torrent-active .torrent-item__size{color:#fff;background:rgba(255,255,255,.14);border:1px solid rgba(255,255,255,.16);border-radius:.7em}" +
            "body.lc-torrent-active .torrent-item__bitrate>span,body.lc-torrent-active .torrent-item__seeds>span,body.lc-torrent-active .torrent-item__grabs>span{background:rgba(255,255,255,.1);border-radius:.5em}" +
            "body.lc-torrent-active .torrent-item.focus::after{border-radius:1.3em;border-width:.18em}" +
            "body.lc-torrent-active .torrent-file__size,body.lc-torrent-active .torrent-serial__size{border-radius:.7em;background:rgba(255,255,255,.12)}" +
            "body.lc-detail-active .full-start-new__buttons .full-start__button span{display:none!important}" +
            "body.lc-detail-active .lc-taste-button svg{fill:#9b9ba3;stroke:#9b9ba3;stroke-width:1.6}" +
            "body.lc-detail-active .lc-taste-button.is-selected svg{fill:#ef6270;stroke:#ef6270}" +
            "body.lc-detail-active .lc-taste-button.focus:not(.is-selected) svg{fill:#71747d;stroke:#71747d}" +
            ".lc-taste-badge{position:absolute;z-index:2;left:.6em;bottom:.6em;width:2em;height:2em;border-radius:50%;display:flex;align-items:center;justify-content:center;background:rgba(20,21,26,.76);border:1px solid rgba(255,255,255,.2);box-shadow:0 .2em .8em rgba(0,0,0,.28)}" +
            ".lc-taste-badge svg{width:1.1em;height:1.1em;fill:#9b9ba3;stroke:#9b9ba3;stroke-width:1.5}" +
            ".lc-taste-badge.is-selected svg{fill:#ef6270;stroke:#ef6270}" +
            "body.lc-detail-active .full-start-new__poster{position:relative}" +
            ".lc-card--continue .lc-card__meta{font-size:.82em;line-height:1.35;color:rgba(255,255,255,.72)}" +
            ".lc-card--continue .lc-progress{left:.65em;right:.65em;bottom:.5em;height:.2em;border-radius:1em;overflow:hidden;background:rgba(255,255,255,.3)}" +
            ".lc-card--continue .lc-progress span{border-radius:1em}" +
            "body.lc-shell-active .scroll__bar,body.lc-shell-active .scroll__line{display:none!important}" +
            ".lc-nav__item{transition:background .1s ease,color .1s ease}" +
            ".lc-grid .lc-card,.lc-strip .lc-card{transition:transform .1s ease}" +
            ".lc-nav,.lc-search-panel,.lc-editor-panel{border-color:rgba(255,255,255,.2);box-shadow:inset 0 1px 0 rgba(255,255,255,.17),inset 0 -1px 0 rgba(255,255,255,.035),0 .7em 2em rgba(0,0,0,.32)}" +
            ".lc-nav__item{transition:background .16s ease,color .16s ease,transform .16s ease,box-shadow .16s ease}" +
            ".lc-nav__item.focus{background:linear-gradient(160deg,#fff,#e4e6ed);box-shadow:inset 0 1px rgba(255,255,255,.9),0 .18em .7em rgba(0,0,0,.24);transform:scale(1.025)}" +
            ".lc-button,.lc-tool,.lc-search-keyrow--actions .lc-search-key,.lc-editor-control{background-image:linear-gradient(155deg,rgba(255,255,255,.10),rgba(255,255,255,0) 58%);box-shadow:inset 0 1px rgba(255,255,255,.17)}" +
            ".lc-button.focus,.lc-tool.focus,.lc-search-key.focus,.lc-editor-control.focus{background-image:linear-gradient(155deg,#fff,#e7e9ef)}" +
            ".lc-grid .lc-card,.lc-strip .lc-card{transition:transform .16s ease-out}" +
            ".lc-poster{box-shadow:inset 0 1px rgba(255,255,255,.12),0 .4em 1.3em rgba(0,0,0,.25)}" +
            "body.lc-theme-active .menu{visibility:hidden!important;pointer-events:none!important}" +
            ".lc-nav{background:linear-gradient(160deg,rgba(103,112,130,.48),rgba(27,30,39,.78) 55%,rgba(15,17,23,.88));border:1px solid rgba(255,255,255,.32);box-shadow:inset 0 1px 0 rgba(255,255,255,.34),inset 0 -1px 0 rgba(255,255,255,.08),0 .7em 2.2em rgba(0,0,0,.48)}" +
            "@supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){.lc-nav{background:linear-gradient(160deg,rgba(124,135,156,.38),rgba(37,40,52,.59) 52%,rgba(19,22,29,.74));-webkit-backdrop-filter:blur(14px);backdrop-filter:blur(14px)}" +
            "}" +
            ".lc-nav__item.focus{background:linear-gradient(155deg,rgba(255,255,255,.99),rgba(218,227,240,.9));box-shadow:inset 0 1px 0 #fff,0 .15em .7em rgba(200,218,255,.35);animation:lc-glass-focus .24s ease-out both}" +
            ".lc-grid .lc-card.focus,.lc-strip .lc-card.focus{animation:lc-card-focus .22s ease-out both}" +
            ".lc-search-panel,.lc-editor-panel{background:linear-gradient(145deg,rgba(104,113,133,.48),rgba(28,31,42,.9) 54%,rgba(17,19,26,.96));border-color:rgba(255,255,255,.26);box-shadow:inset 0 1px 0 rgba(255,255,255,.27),0 1em 2.5em rgba(0,0,0,.38)}" +
            "@keyframes lc-glass-focus{from{transform:scale(.94)}" +
            "to{transform:scale(1.025)}" +
            "}" +
            "@keyframes lc-card-focus{from{transform:scale(1)}" +
            "to{transform:scale(1.035)}" +
            "}" +
            "body.lc-reduce-blur .lc-nav,body.lc-reduce-blur .lc-search-panel{background:rgba(24,26,33,.98)!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
            ".lc-card .lc-poster:after{content:\"\";position:absolute;z-index:3;top:0;bottom:0;left:-85%;width:65%;pointer-events:none;opacity:0;background:linear-gradient(105deg,transparent,rgba(255,255,255,.32),rgba(255,255,255,.08),transparent);transform:skewX(-18deg)}" +
            ".lc-card.focus .lc-poster:after{animation:lc-glass-sheen .65s ease-out both}" +
            ".lc-grid .lc-card.focus,.lc-strip .lc-card.focus{animation:lc-glass-tilt .38s cubic-bezier(.2,.7,.25,1) both}" +
            ".lc-nav__item.focus{animation:lc-glass-pill .32s cubic-bezier(.2,.7,.25,1) both}" +
            "@keyframes lc-glass-sheen{0%{opacity:0;left:-85%}" +
            "18%{opacity:1}" +
            "100%{opacity:0;left:125%}" +
            "}" +
            "@keyframes lc-glass-tilt{0%{transform:perspective(900px) rotateY(-3deg) scale(1)}" +
            "60%{transform:perspective(900px) rotateY(1deg) scale(1.045)}" +
            "100%{transform:perspective(900px) rotateY(0deg) scale(1.035)}" +
            "}" +
            "@keyframes lc-glass-pill{0%{transform:scale(.92)}" +
            "65%{transform:scale(1.045)}" +
            "100%{transform:scale(1.025)}" +
            "}" +
            "body.lc-motion-off .lc-card.focus .lc-poster:after{display:none}" +
            "body.lc-motion-off .lc-nav__item.focus,body.lc-motion-off .lc-grid .lc-card.focus,body.lc-motion-off .lc-strip .lc-card.focus{animation:none!important;transition:none!important}" +
            "body.lc-theme-active .selectbox__content,body.lc-theme-active .settings__content,body.lc-theme-active .modal__content,body.lc-theme-active .settings-input__content,.lc-editor-panel{border:1px solid rgba(255,255,255,.25);background:linear-gradient(145deg,rgba(83,92,111,.83),rgba(29,32,42,.94) 42%,rgba(17,19,25,.97));box-shadow:inset 0 1px 0 rgba(255,255,255,.25),inset 0 -1px 0 rgba(255,255,255,.05),0 1.1em 3.2em rgba(0,0,0,.5);animation:lc-panel-reveal .2s ease-out both}" +
            "body.lc-theme-active .selectbox-item,body.lc-theme-active .settings-folder,body.lc-theme-active .settings-param,body.lc-theme-active .modal__button{transition:background .16s ease,box-shadow .16s ease,color .16s ease}" +
            "body.lc-theme-active .selectbox-item.focus,body.lc-theme-active .settings-folder.focus,body.lc-theme-active .settings-param.focus,body.lc-theme-active .modal__button.focus{box-shadow:inset 0 1px rgba(255,255,255,.9),0 .25em .8em rgba(0,0,0,.24)}" +
            "@supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){body.lc-theme-active .selectbox__content,body.lc-theme-active .settings__content,body.lc-theme-active .modal__content,body.lc-theme-active .settings-input__content{-webkit-backdrop-filter:blur(18px) saturate(135%);backdrop-filter:blur(18px) saturate(135%);background:linear-gradient(145deg,rgba(91,100,119,.68),rgba(29,32,42,.83) 45%,rgba(17,19,25,.9))}" +
            "}" +
            "body.lc-reduce-blur.lc-theme-active .selectbox__content,body.lc-reduce-blur.lc-theme-active .settings__content,body.lc-reduce-blur.lc-theme-active .modal__content,body.lc-reduce-blur.lc-theme-active .settings-input__content{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:rgba(24,26,33,.98)!important}" +
            "@keyframes lc-panel-reveal{from{opacity:0}" +
            "to{opacity:1}" +
            "}" +
            "body.lc-motion-off.lc-theme-active .selectbox__content,body.lc-motion-off.lc-theme-active .settings__content,body.lc-motion-off.lc-theme-active .modal__content,body.lc-motion-off.lc-theme-active .settings-input__content,body.lc-motion-off .lc-editor-panel{animation:none!important}" +
            ".lc-card.lc-pointer-active{z-index:4}" +
            ".lc-card.lc-pointer-active .lc-poster{transform:perspective(950px) rotateX(var(--lc-pointer-rx,0deg)) rotateY(var(--lc-pointer-ry,0deg));transition:transform .12s ease-out;box-shadow:0 .9em 2em rgba(0,0,0,.4),inset 0 1px rgba(255,255,255,.25)}" +
            ".lc-card .lc-poster:before{content:\"\";position:absolute;inset:0;z-index:2;pointer-events:none;opacity:0;background:radial-gradient(circle at var(--lc-pointer-x,50%) var(--lc-pointer-y,50%),rgba(255,255,255,.32),rgba(255,255,255,.09) 28%,transparent 65%);transition:opacity .15s ease}" +
            ".lc-card.lc-pointer-active .lc-poster:before{opacity:1}" +
            ".lc-card.lc-pointer-active .lc-poster:after{animation:none!important;opacity:0!important}" +
            "body.lc-motion-off .lc-card .lc-poster:before{display:none}" +
            ".lc-nav__indicator{position:absolute;z-index:0;top:.3em;bottom:.3em;left:0;width:0;opacity:0;border-radius:999px;pointer-events:none;background:linear-gradient(145deg,rgba(244,249,255,.55),rgba(174,194,225,.28) 48%,rgba(255,255,255,.12));border:1px solid rgba(255,255,255,.45);box-shadow:inset 0 1px 0 rgba(255,255,255,.65),inset 0 -1px 0 rgba(164,195,255,.18),0 .25em .9em rgba(0,0,0,.3);transition:transform .28s cubic-bezier(.22,.8,.25,1),width .28s cubic-bezier(.22,.8,.25,1),opacity .15s ease}" +
            ".lc-nav__item{position:relative;z-index:1}" +
            ".lc-nav.has-indicator .lc-nav__item.focus{background:transparent;box-shadow:none;color:#fff;animation:none;transform:none}" +
            ".lc-poster{border-radius:1.05em}" +
            ".lc-button,.lc-tool,.lc-retry,.lc-search-panel,.lc-editor-panel{border-radius:1.25em}" +
            ".lc-search-input,.lc-search-key,.lc-editor-control{border-radius:.9em}" +
            "body.lc-theme-active .selectbox__content,body.lc-theme-active .modal__content,body.lc-theme-active .settings-input__content{border-radius:1.45em}" +
            "body.lc-motion-off .lc-nav__indicator{transition:none!important}" +
            ".lc-kind,.lc-rating,.lc-taste-badge{z-index:4;border-color:rgba(255,255,255,.3);box-shadow:inset 0 1px 0 rgba(255,255,255,.2),0 .2em .7em rgba(0,0,0,.32)}" +
            ".lc-kind,.lc-taste-badge{background:linear-gradient(145deg,rgba(74,79,91,.58),rgba(17,19,25,.72))}" +
            ".lc-rating--high{background:linear-gradient(135deg,rgba(49,135,102,.72),rgba(17,69,67,.82))}" +
            ".lc-rating--mid{background:linear-gradient(135deg,rgba(161,124,57,.74),rgba(89,59,38,.84))}" +
            ".lc-rating--low{background:linear-gradient(135deg,rgba(153,81,91,.74),rgba(82,40,55,.84))}" +
            "@supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){.lc-kind,.lc-rating,.lc-taste-badge{-webkit-backdrop-filter:blur(8px) saturate(135%);backdrop-filter:blur(8px) saturate(135%)}" +
            "}" +
            "body.lc-reduce-blur .lc-kind,body.lc-reduce-blur .lc-rating,body.lc-reduce-blur .lc-taste-badge{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
            "body.lc-reduce-blur .lc-kind,body.lc-reduce-blur .lc-taste-badge{background:rgba(24,26,33,.94)}" +
            "body.lc-reduce-blur .lc-rating--high{background:linear-gradient(135deg,#318766,#114543)}" +
            "body.lc-reduce-blur .lc-rating--mid{background:linear-gradient(135deg,#a17c39,#593b26)}" +
            "body.lc-reduce-blur .lc-rating--low{background:linear-gradient(135deg,#99515b,#522837)}" +
            ".lc-taste-badge.is-selected,body.lc-detail-active .lc-taste-button.is-selected{background:linear-gradient(140deg,rgba(255,66,54,.88),rgba(255,130,119,.82));border:1px solid rgba(255,190,183,.8);box-shadow:inset 0 1px 0 rgba(255,233,229,.48),0 .25em .8em rgba(80,13,16,.3)}" +
            ".lc-taste-badge.is-selected svg,body.lc-detail-active .lc-taste-button.is-selected svg{fill:#ffd0c9;stroke:#ffd0c9}" +
            "body.lc-detail-active .lc-taste-button.is-selected.focus{background:linear-gradient(140deg,#ff544b,#ff9288);box-shadow:0 0 0 .12em rgba(255,255,255,.95),inset 0 1px rgba(255,238,235,.6)}" +
            "body.lc-reduce-blur .lc-taste-badge.is-selected{background:linear-gradient(140deg,#ef514b,#ef837c)}" +
            ".lc-nav__indicator{transition-timing-function:cubic-bezier(.22,.82,.22,1.06);background:linear-gradient(160deg,rgba(244,249,255,.62),rgba(174,194,225,.3) 52%,rgba(255,255,255,.14));box-shadow:inset 0 1px 0 rgba(255,255,255,.8),inset 0 -1px 0 rgba(155,190,255,.25),0 .25em .9em rgba(0,0,0,.32)}" +
            ".lc-nav__indicator:after{content:\"\";position:absolute;inset:1px;border-radius:inherit;pointer-events:none;background:linear-gradient(115deg,rgba(255,255,255,.32),transparent 38%,rgba(181,216,255,.12));opacity:.8}" +
            ".lc-nav__indicator.is-moving:after{animation:lc-glass-stretch .32s ease-out both}" +
            "@keyframes lc-glass-stretch{0%{transform:scaleX(.94);opacity:.45}" +
            "55%{transform:scaleX(1.045);opacity:1}" +
            "100%{transform:scaleX(1);opacity:.8}" +
            "}" +
            "body.lc-motion-off .lc-nav__indicator.is-moving:after{animation:none!important}" +
            "body.lc-theme-active .selectbox__content,body.lc-theme-active .settings__content,body.lc-theme-active .modal__content,body.lc-theme-active .settings-input__content,.lc-editor-panel{border-color:rgba(255,255,255,.28);box-shadow:inset 0 1px 0 rgba(255,255,255,.32),inset 0 -1px 0 rgba(180,205,255,.06),0 1.1em 3.2em rgba(0,0,0,.52)}" +
            "body.lc-theme-active .selectbox-item.focus,body.lc-theme-active .settings-folder.focus,body.lc-theme-active .settings-param.focus,body.lc-theme-active .modal__button.focus{border-radius:1em;background:linear-gradient(150deg,#fff,#e2e8f3);color:#17181d;box-shadow:inset 0 1px rgba(255,255,255,.95),0 .25em .8em rgba(0,0,0,.25)}" +
            ".lc-kind,.lc-rating,.lc-taste-badge{box-shadow:inset 0 1px 0 rgba(255,255,255,.3),inset 0 -1px 0 rgba(255,255,255,.06),0 .2em .7em rgba(0,0,0,.34)}" +
            ".lc-card .lc-poster:after{left:0;transform:translateX(-140%) skewX(-18deg)}" +
            "@keyframes lc-glass-sheen{0%{opacity:0;transform:translateX(-140%) skewX(-18deg)}" +
            "18%{opacity:1}" +
            "100%{opacity:0;transform:translateX(220%) skewX(-18deg)}" +
            "}" +
            ".lc-card .lc-poster:before,.lc-card .lc-poster:after{display:none!important}" +
            ".lc-grid .lc-card.focus,.lc-strip .lc-card.focus{animation:none!important;transform:scale(1.035);transition:transform .14s ease-out}" +
            ".lc-nav__indicator{overflow:visible}" +
            ".lc-nav__indicator:before{content:\"\";position:absolute;inset:-1px;border-radius:inherit;background:linear-gradient(150deg,rgba(244,249,255,.55),rgba(176,197,230,.32));border:1px solid rgba(255,255,255,.3);opacity:0;pointer-events:none}" +
            ".lc-nav__indicator.is-moving:before{animation:lc-capsule-stretch .36s ease-out both}" +
            "@keyframes lc-capsule-stretch{0%{opacity:.5;transform:scaleX(1)}" +
            "45%{opacity:.75;transform:scaleX(1.22) scaleY(.91)}" +
            "100%{opacity:0;transform:scaleX(1)}" +
            "}" +
            ".lc-search-panel{background:linear-gradient(145deg,rgba(100,109,128,.48),rgba(26,29,39,.88) 50%,rgba(17,19,25,.96));border:1px solid rgba(255,255,255,.25)}" +
            ".lc-search-input{background:linear-gradient(145deg,rgba(255,255,255,.1),rgba(255,255,255,.025));border:1px solid rgba(255,255,255,.17);box-shadow:inset 0 1px rgba(255,255,255,.12)}" +
            ".lc-search-key{position:relative;overflow:hidden;border:1px solid rgba(255,255,255,.08);background:linear-gradient(145deg,rgba(255,255,255,.09),rgba(255,255,255,.025));box-shadow:inset 0 1px rgba(255,255,255,.1)}" +
            ".lc-search-key.focus,.lc-search-key:hover{color:#12151d;border-color:rgba(255,255,255,.86);background:linear-gradient(145deg,rgba(255,255,255,.98),rgba(202,216,237,.94));box-shadow:inset 0 1px #fff,0 .2em .8em rgba(170,200,255,.3)}" +
            ".lc-search-key:after{content:\"\";position:absolute;inset:0;pointer-events:none;border-radius:inherit;background:linear-gradient(110deg,transparent 15%,rgba(255,255,255,.85) 48%,transparent 75%);opacity:0;transform:translateX(-110%)}" +
            ".lc-search-key.focus:after{animation:lc-key-glint .42s ease-out both}" +
            "@keyframes lc-key-glint{0%{opacity:0;transform:translateX(-110%)}" +
            "30%{opacity:.7}" +
            "100%{opacity:0;transform:translateX(110%)}" +
            "}" +
            ".lc-category-grid .lc-choice,.lc-category-grid .lc-choice:nth-child(n){background:linear-gradient(145deg,rgba(130,143,169,.36),rgba(52,59,76,.56) 52%,rgba(25,28,38,.78));border:1px solid rgba(255,255,255,.25);box-shadow:inset 0 1px rgba(255,255,255,.26),0 .5em 1.4em rgba(0,0,0,.24)}" +
            ".lc-category-grid .lc-choice.focus{background:linear-gradient(145deg,rgba(195,210,232,.62),rgba(88,100,124,.76));box-shadow:inset 0 1px rgba(255,255,255,.5),0 .8em 2em rgba(0,0,0,.35)}" +
            ".lc-tool{background:linear-gradient(145deg,rgba(111,123,147,.45),rgba(33,37,48,.8));border:1px solid rgba(255,255,255,.24);box-shadow:inset 0 1px rgba(255,255,255,.22)}" +
            ".lc-tool.focus{background:linear-gradient(145deg,#fff,#d9e3f2);color:#14161b}" +
            "body.lc-motion-off .lc-nav__indicator.is-moving:before,body.lc-motion-off .lc-search-key.focus:after{animation:none!important;opacity:0}" +
            ".lc-search-panel{position:relative;overflow:hidden}" +
            ".lc-search-glow{position:absolute;z-index:0;top:0;left:0;width:13em;height:13em;margin:-6.5em 0 0 -6.5em;pointer-events:none;opacity:0;background:radial-gradient(circle,rgba(203,222,255,.25),rgba(129,169,235,.10) 38%,transparent 72%);transition:transform .28s ease-out,opacity .18s ease}" +
            ".lc-search-panel>.lc-search-bar,.lc-search-panel>.lc-search-keyboard,.lc-search-panel>.lc-search-history{position:relative;z-index:1}" +
            ".lc-search-keyboard .lc-search-key:not(.lc-search-key--action){background:transparent;border-color:transparent;box-shadow:none}" +
            ".lc-search-keyboard .lc-search-key:not(.lc-search-key--action).focus,.lc-search-keyboard .lc-search-key:not(.lc-search-key--action):hover{background:#f5f6fa;color:#101116;border-color:rgba(255,255,255,.85);box-shadow:0 .25em .9em rgba(0,0,0,.2)}" +
            ".lc-search-key:after{display:none!important}" +
            ".lc-search-keyrow--actions .lc-search-key{background:rgba(255,255,255,.08);border:1px solid rgba(255,255,255,.15)}" +
            "body.lc-motion-off .lc-search-glow{display:none!important}" +
            ".lc-nav__indicator{transition:transform .28s ease-out,opacity .15s ease}" +
            ".lc-nav__indicator:before{display:none!important}" +
            ".lc-nav__indicator:after{animation:none!important}" +
            ".lc-rating{border-radius:999px;border:1px solid rgba(255,255,255,.28);color:#fff;font-weight:600;box-shadow:inset 0 1px 0 rgba(255,255,255,.2);text-shadow:0 1px 2px rgba(0,0,0,.7);transition:box-shadow .2s ease,border-color .2s ease}" +
            ".lc-rating--low{background:rgba(248,113,113,.3);border-color:rgba(248,113,113,.52)}" +
            ".lc-rating--neutral{background:rgba(95,105,119,.44);border-color:rgba(201,210,220,.35)}" +
            ".lc-rating--good{background:rgba(74,222,128,.25);border-color:rgba(74,222,128,.48)}" +
            ".lc-rating--gold{background:rgba(245,208,120,.27);border-color:rgba(245,208,120,.6)}" +
            "@supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){.lc-rating{-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}" +
            "}" +
            ".lc-grid .lc-card,.lc-strip .lc-card{transition:transform .2s ease-out}" +
            ".lc-grid .lc-card.focus,.lc-strip .lc-card.focus{transform:scale(1.05);transition:transform .2s ease-out}" +
            ".lc-card.focus .lc-rating{box-shadow:inset 0 1px 0 rgba(255,255,255,.55)}" +
            "body.lc-reduce-blur .lc-rating{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
            "body.lc-reduce-blur .lc-rating--low{background:rgba(128,49,53,.94);border-color:rgba(248,113,113,.55)}" +
            "body.lc-reduce-blur .lc-rating--neutral{background:rgba(59,67,78,.95)}" +
            "body.lc-reduce-blur .lc-rating--good{background:rgba(28,92,55,.95)}" +
            "body.lc-reduce-blur .lc-rating--gold{background:rgba(104,79,31,.95)}" +
            "body.lc-motion-off .lc-card.focus .lc-rating{transition:none}" +
            ".lc-rating__star{display:inline-block;margin-right:.22em;color:#f5d078;text-shadow:none}" +
            ".lc-rating--low,.lc-card.focus .lc-rating--low{border-color:rgba(248,113,113,.9);box-shadow:inset 0 1px 0 rgba(255,255,255,.32),0 0 .55em rgba(248,113,113,.55)}" +
            ".lc-rating--neutral,.lc-card.focus .lc-rating--neutral{border-color:rgba(218,227,237,.72);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 .5em rgba(200,215,230,.3)}" +
            ".lc-rating--good,.lc-card.focus .lc-rating--good{border-color:rgba(74,222,128,.88);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 .55em rgba(74,222,128,.5)}" +
            ".lc-rating--gold,.lc-card.focus .lc-rating--gold{border-color:rgba(245,208,120,.95);box-shadow:inset 0 1px 0 rgba(255,255,255,.38),0 0 .65em rgba(245,208,120,.62)}" +
            ".lc-kind{display:inline-flex;align-items:center;gap:.3em;border-radius:999px;background:rgba(20,23,30,.76);border:1px solid rgba(255,255,255,.3);box-shadow:inset 0 1px rgba(255,255,255,.18);color:#fff}" +
            ".lc-kind svg{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}" +
            ".lc-rating--low,.lc-card.focus .lc-rating--low{background:linear-gradient(145deg,rgba(248,113,113,.42),rgba(22,20,26,.76));border-color:rgba(248,113,113,.85)}" +
            ".lc-rating--neutral,.lc-card.focus .lc-rating--neutral{background:linear-gradient(145deg,rgba(155,164,177,.4),rgba(22,25,32,.78));border-color:rgba(220,227,235,.68)}" +
            ".lc-rating--good,.lc-card.focus .lc-rating--good{background:linear-gradient(145deg,rgba(74,222,128,.4),rgba(18,30,25,.78));border-color:rgba(74,222,128,.85)}" +
            ".lc-rating--gold,.lc-card.focus .lc-rating--gold{background:linear-gradient(145deg,rgba(245,208,120,.44),rgba(32,27,17,.8));border-color:rgba(245,208,120,.9)}" +
            ".lc-taste-badge,.lc-taste-badge.is-selected{cursor:pointer;background:rgba(20,23,30,.76);border:1px solid rgba(255,255,255,.36);box-shadow:inset 0 1px rgba(255,255,255,.2),0 .2em .7em rgba(0,0,0,.3);transition:transform .18s ease,background .18s ease}" +
            ".lc-taste-badge svg{fill:none;stroke:#fff;stroke-width:1.8}" +
            ".lc-taste-badge.is-selected svg{fill:#fa79a3;stroke:#fa79a3}" +
            ".lc-taste-badge.is-pressed{transform:scale(.85)}" +
            "@supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){.lc-kind,.lc-taste-badge{-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}" +
            "}" +
            "body.lc-reduce-blur .lc-kind,body.lc-reduce-blur .lc-taste-badge,body.lc-reduce-blur .lc-taste-badge.is-selected{background:rgba(20,23,30,.96);-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
            "body.lc-reduce-blur .lc-rating--low{background:rgba(128,49,53,.94)}" +
            "body.lc-reduce-blur .lc-rating--neutral{background:rgba(59,67,78,.95)}" +
            "body.lc-reduce-blur .lc-rating--good{background:rgba(28,92,55,.95)}" +
            "body.lc-reduce-blur .lc-rating--gold{background:rgba(104,79,31,.95)}" +
            "body.lc-motion-off .lc-taste-badge{transition:none!important}" +
            ".lc-kind,.lc-taste-badge{border-color:rgba(218,227,237,.72);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 .5em rgba(200,215,230,.3)}" +
            ".lc-taste-badge.is-selected{border-color:rgba(250,121,163,.85);box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 .55em rgba(250,121,163,.48)}" +
            ".lc-taste-badge{pointer-events:none;cursor:default}" +
            ".lc-kind,.lc-taste-badge{box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 .7em rgba(200,215,230,.6)}" +
            ".lc-taste-badge.is-selected{box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 .75em rgba(250,121,163,.9)}" +
            ".lc-rating--low,.lc-card.focus .lc-rating--low{box-shadow:inset 0 1px 0 rgba(255,255,255,.32),0 0 .75em rgba(248,113,113,.9)}" +
            ".lc-rating--neutral,.lc-card.focus .lc-rating--neutral{box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 .7em rgba(200,215,230,.6)}" +
            ".lc-rating--good,.lc-card.focus .lc-rating--good{box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 .75em rgba(74,222,128,.9)}" +
            ".lc-rating--gold,.lc-card.focus .lc-rating--gold{box-shadow:inset 0 1px 0 rgba(255,255,255,.38),0 0 .85em rgba(245,208,120,.95)}" +
            ".lc-filter-tools{gap:.65em;align-items:center}" +
            ".lc-filter-tools .lc-filter,.lc-filter-clear{display:inline-flex;align-items:center;justify-content:center;min-height:2.4em;padding:.35em 1em;border-radius:999px;border:1px solid rgba(255,255,255,.2);background:rgba(35,38,46,.84);color:#fff;font-weight:600;line-height:1.2;box-shadow:inset 0 1px rgba(255,255,255,.1);transition:background .2s ease,border-color .2s ease}" +
            ".lc-filter__arrow{margin-left:.5em;opacity:.7}" +
            ".lc-filter-tools .lc-filter.is-active{background:rgba(96,112,139,.68);border-color:rgba(189,209,238,.5)}" +
            ".lc-filter-clear{min-width:2.4em;padding:.3em;margin-left:-.5em;font-size:1em}" +
            ".lc-filter-tools .lc-filter.focus,.lc-filter-clear.focus{background:#f5f6fa;color:#13151a;border-color:#fff}" +
            ".lc-filter-clear.focus{box-shadow:0 0 0 2px rgba(255,255,255,.5)}" +
            "@supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){.lc-filter-tools .lc-filter,.lc-filter-clear{-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);background-color:rgba(35,38,46,.65)}" +
            ".lc-filter-tools .lc-filter.is-active{background-color:rgba(96,112,139,.6)}" +
            "}" +
            "body.lc-reduce-blur .lc-filter-tools .lc-filter,body.lc-reduce-blur .lc-filter-clear{-webkit-backdrop-filter:none!important;backdrop-filter:none!important;background:rgba(35,38,46,.96)}" +
            "body.lc-reduce-blur .lc-filter-tools .lc-filter.is-active{background:rgba(85,101,127,.96)}" +
            "body.lc-reduce-blur .lc-filter-tools .lc-filter.focus,body.lc-reduce-blur .lc-filter-clear.focus{background:#f5f6fa;color:#13151a}" +
            "body.lc-filter-select-open.selectbox--open .selectbox:not(.selectbox--fullsize) .selectbox__content{border-radius:16px}" +
            "body.lc-filter-closing .selectbox:not(.selectbox--fullsize) .selectbox__content{top:50%;left:50%;bottom:auto;width:35em;max-width:88vw;height:auto!important;max-height:82vh;border-radius:16px;overflow:hidden;transform:translate(-50%,-50%)!important;pointer-events:none;animation:lc-filter-close .2s ease-out both!important}" +
            "body.lc-filter-closing .selectbox__layer{display:block;pointer-events:none;animation:lc-filter-close .2s ease-out both}" +
            "@keyframes lc-filter-close{from{opacity:1}" +
            "to{opacity:0}" +
            "}" +
            ".lc-filter__icon{display:block;width:1.15em;height:1.15em;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}" +
            ".lc-filter__icon:not(:last-child){margin-right:.45em}" +
            ".lc-filter-tools .lc-filter-reset{display:inline-flex;align-items:center;min-height:2.4em;padding:.35em .8em;border:1px solid transparent;border-radius:999px;background:none;color:rgba(255,255,255,.62);box-shadow:none;font-weight:600;transition:background .2s ease,color .2s ease}" +
            ".lc-search-layout{background:radial-gradient(ellipse at 18% 7%,rgba(35,91,157,.19),transparent 37%),radial-gradient(ellipse at 78% 12%,rgba(128,49,89,.13),transparent 35%),radial-gradient(ellipse at 35% 78%,rgba(74,49,119,.10),transparent 38%)}" +
            ".lc-search-column{min-width:0}" +
            ".lc-search-head{display:flex;align-items:center;margin-bottom:1.15em}" +
            ".lc-search-head .lc-search-bar,.lc-search-head .lc-search-mic{-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px);box-sizing:border-box;height:3.1em;background:linear-gradient(145deg,rgba(98,130,176,.38),rgba(22,28,40,.8));border:1px solid rgba(204,225,255,.55);box-shadow:inset 0 1px rgba(255,255,255,.38),0 0 .85em rgba(130,190,255,.32)}" +
            ".lc-search-head .lc-search-bar{display:flex;align-items:center;border-radius:999px;flex:1;min-width:0;margin:0;padding:0 1.15em}" +
            ".lc-search-mic{flex:0 0 3.1em;display:flex;align-items:center;justify-content:center;margin-right:.65em;border-radius:50%;color:#eef5ff;cursor:pointer}" +
            ".lc-search-mic svg{width:1.5em;height:1.5em;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;pointer-events:none}" +
            ".lc-search-layout .lc-search-input{background:transparent;border:0;box-shadow:none;padding:.75em 0;min-width:0;color:#fff}" +
            ".lc-search-layout .lc-search-input:focus{box-shadow:none}" +
            ".lc-search-keyboard .lc-search-key:not(.lc-search-key--action).focus,.lc-search-keyboard .lc-search-key:not(.lc-search-key--action):hover,.lc-search-keyboard .lc-search-key.focus,.lc-search-keyboard .lc-search-key:hover{border-radius:12px}" +
            ".lc-search-head .lc-search-mic.focus,.lc-search-head .lc-search-mic:hover,.lc-search-keyboard .lc-search-key.focus,.lc-search-keyboard .lc-search-key:hover,.lc-search-keyboard .lc-search-key:not(.lc-search-key--action).focus,.lc-search-keyboard .lc-search-key:not(.lc-search-key--action):hover{color:#fff;border-color:rgba(207,227,255,.85);background:linear-gradient(145deg,rgba(165,195,235,.35),rgba(65,88,123,.25));box-shadow:inset 0 1px rgba(255,255,255,.55),0 0 .65em rgba(160,207,255,.55),0 0 1.25em rgba(108,168,250,.22);transform:none}" +
            "body.lc-reduce-blur .lc-search-layout .lc-search-mic:not(.focus):not(:hover),body.lc-reduce-blur .lc-search-layout .lc-search-bar{-webkit-backdrop-filter:none;backdrop-filter:none;background:rgba(31,40,55,.96)}" +
            ".lc,.lc-home-wait{background-color:#090b12;background-image:radial-gradient(ellipse 42em 32em at 13% 7%,rgba(27,107,196,.48),transparent 72%),radial-gradient(ellipse 38em 30em at 80% 12%,rgba(170,51,91,.38),transparent 72%),radial-gradient(ellipse 39em 33em at 36% 58%,rgba(94,57,166,.31),transparent 72%),linear-gradient(145deg,#0b1020,#090a10 65%);background-repeat:no-repeat;background-size:100% 100%}" +
            ".lc-search-layout{background:none}" +
            ".lc-dash-sheet,.lc-home-wait__panel,.lc-nav,.lc-search-panel,.lc-editor-panel,.lc-button,.lc-retry,.lc-history-item,.lc-editor-control,.lc-category-grid .lc-choice,.lc-tool:not(.lc-filter-reset),.lc-search-keyrow--actions .lc-search-key{box-shadow:inset 0 1px 0 rgba(230,242,255,.32),0 0 .85em rgba(130,190,255,.32),0 0 1.8em rgba(108,158,240,.12)}" +
            ".lc-filter-tools .lc-filter,.lc-filter-tools .lc-filter.is-active{box-shadow:inset 0 1px 0 rgba(230,242,255,.32),0 0 .85em rgba(130,190,255,.32),0 0 1.8em rgba(108,158,240,.12)}" +
            ".lc-filter-tools .lc-filter.focus,.lc-button.focus,.lc-retry.focus,.lc-category-grid .lc-choice.focus,.lc-editor-control.focus,.lc-history-item.focus{box-shadow:inset 0 1px rgba(255,255,255,.75),0 0 1em rgba(175,216,255,.58),0 0 1.8em rgba(108,158,240,.22)}" +
            "body.lc-theme-active .selectbox__content,body.lc-theme-active .settings__content,body.lc-theme-active .modal__content,body.lc-theme-active .settings-input__content{box-shadow:inset 0 1px 0 rgba(230,242,255,.32),0 0 1em rgba(130,190,255,.32),0 0 2em rgba(108,158,240,.14),0 1.1em 3.2em rgba(0,0,0,.5)}" +
            "body.lc-theme-active .settings-folder,body.lc-theme-active .settings-param,body.lc-theme-active .modal__button,body.lc-torrent-active .explorer__files .torrent-filter .simple-button,body.lc-torrent-active .torrent-item,body.lc-torrent-active .explorer-card{box-shadow:inset 0 1px rgba(230,242,255,.22),0 0 .8em rgba(130,190,255,.25),0 0 1.5em rgba(108,158,240,.1)}" +
            ".lc-filter-tools .lc-filter-reset:not(.focus):not(:hover){box-shadow:none}" +
            ".lc-card .lc-poster{border-color:rgba(208,227,255,.32);box-shadow:inset 0 1px rgba(235,245,255,.35),0 0 .85em rgba(130,190,255,.32),0 0 1.8em rgba(108,158,240,.12),0 .4em 1.3em rgba(0,0,0,.25)}" +
            ".lc-card.focus .lc-poster{border-color:#fff;box-shadow:0 0 0 .12em #fff,inset 0 1px rgba(255,255,255,.55),0 0 1em rgba(175,216,255,.58),0 0 1.8em rgba(108,158,240,.22),0 .7em 1.5em rgba(0,0,0,.5)}" +
            ".lc-category-grid .lc-choice:nth-child(n){aspect-ratio:16/9;height:auto;min-width:0;padding:.6em;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:.45em;border-radius:22px;border:1px solid rgba(225,237,255,.3);background:linear-gradient(145deg,rgba(var(--lc-category-color),.48),rgba(var(--lc-category-color),.18) 58%,rgba(15,19,29,.83));box-shadow:inset 0 1px rgba(255,255,255,.3),0 0 .85em rgba(var(--lc-category-color),.35);transition:transform .22s ease,background .22s ease,box-shadow .22s ease,border-color .22s ease}" +
            ".lc-category-grid .lc-choice:before{display:none}" +
            ".lc-category-grid .lc-choice .lc-choice__icon{position:relative;z-index:1;display:flex;width:2em;height:2em;flex:none;border:0;border-radius:0;background:none;color:rgba(255,255,255,.92)}" +
            ".lc-category-grid .lc-choice .lc-choice__icon svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.55;stroke-linecap:round;stroke-linejoin:round}" +
            ".lc-category-grid .lc-choice .lc-choice__label{display:block;min-width:0;width:100%;font-size:.92em;font-weight:600;line-height:1.15;letter-spacing:0;white-space:normal;overflow-wrap:normal;word-break:normal;text-shadow:0 1px 5px rgba(0,0,0,.4)}" +
            ".lc-category-grid .lc-choice--long .lc-choice__label{font-size:.76em;letter-spacing:-.02em}" +
            ".lc-category-grid .lc-choice.focus:nth-child(n){transform:scale(1.04);outline:none;border-color:rgba(255,255,255,.95);background:linear-gradient(145deg,rgba(var(--lc-category-color),.72),rgba(var(--lc-category-color),.36) 58%,rgba(18,22,32,.88));box-shadow:inset 0 1px rgba(255,255,255,.65),0 0 0 1px rgba(255,255,255,.75),0 0 1.2em rgba(var(--lc-category-color),.75),0 0 2em rgba(var(--lc-category-color),.3)}" +
            "@supports not (aspect-ratio:16/9){.lc-category-grid .lc-choice:nth-child(n){height:0;padding:56.25% 0 0;display:block}" +
            ".lc-category-grid .lc-choice .lc-choice__icon{position:absolute;top:20%;left:50%;transform:translateX(-50%)}" +
            ".lc-category-grid .lc-choice .lc-choice__label{position:absolute;top:62%;left:0;padding:0 .3em}" +
            "}" +
            "@media screen and (max-width:800px){.lc-category-grid.lc-cols-3,.lc-category-grid.lc-cols-4,.lc-category-grid.lc-cols-5,.lc-category-grid.lc-cols-6{grid-template-columns:repeat(3,minmax(0,1fr))}" +
            "}" +
            "@media screen and (max-width:480px){.lc-category-grid.lc-cols-2,.lc-category-grid.lc-cols-3,.lc-category-grid.lc-cols-4,.lc-category-grid.lc-cols-5,.lc-category-grid.lc-cols-6{grid-template-columns:repeat(2,minmax(0,1fr))}" +
            "}" +
            "body.lc-theme-active,.lc,.lc-editor-layer,.lc-home-wait{" +
            "--lc-focus-fill:linear-gradient(140deg,rgba(92,159,209,.74),rgba(40,70,105,.9));" +
            "--lc-focus-edge:#bdecff;" +
            "--lc-focus-light:inset 0 1px .75em rgba(139,226,255,.32),0 0 .85em rgba(72,185,255,.63);" +
            "--lc-panel-fill:linear-gradient(145deg,rgba(43,62,91,.97),rgba(15,23,41,.98))" +
            "}" +
            "body.lc-theme-active,.lc,.lc-editor-layer,.lc-home-wait{--lc-font-size-hero:3em;--lc-font-size-page:2.4em;--lc-font-size-section:1.36em;--lc-font-size-card:.9em;--lc-font-size-secondary:.75em;--lc-font-size-category:.92em;--lc-font-size-category-long:.76em;--lc-text-primary:#fff;--lc-text-secondary:rgba(255,255,255,.66);--lc-weight-regular:400;--lc-weight-control:500;--lc-weight-card:550;--lc-weight-heading:650;--lc-weight-rating:600;font-family:\"Cinema Inter\",Arial,sans-serif;font-weight:400;font-weight:var(--lc-weight-regular,400)}" +
            "@supports (font-variation-settings:normal){body.lc-theme-active,.lc,.lc-editor-layer,.lc-home-wait{font-family:\"Cinema Inter Variable\",\"Cinema Inter\",Arial,sans-serif}" +
            "}" +
            ".lc input,.lc button,.lc-editor-layer button,body.lc-theme-active .selectbox__content,body.lc-theme-active .settings__content,body.lc-theme-active .modal__content,body.lc-theme-active .settings-input__content,body.lc-theme-active .full-start-new,body.lc-theme-active .explorer__files{font-family:inherit}" +
            ".lc-title,.lc-page-title,.lc-row__title,.lc-editor-title,body.lc-theme-active .settings__title,body.lc-theme-active .selectbox__title,body.lc-theme-active .modal__title,body.lc-detail-active .full-start-new__title,body.lc-detail-active .full-start__title{font-weight:600;font-weight:var(--lc-weight-heading,650);letter-spacing:-.025em}" +
            ".lc-title{font-size:var(--lc-font-size-hero,3em)}" +
            ".lc-page-title{font-size:var(--lc-font-size-page,2.4em)}" +
            ".lc-row__title{font-size:var(--lc-font-size-section,1.36em)}" +
            ".lc-card__title{font-size:var(--lc-font-size-card,.9em);font-weight:600;font-weight:var(--lc-weight-card,550)}" +
            ".lc-dash-tab,.lc-dash-option,.lc-home-wait__panel,.lc-nav__item,.lc-button,.lc-tool,.lc-retry,.lc-search-key,.lc-search-keyrow--actions .lc-search-key,.lc-history-item,.lc-editor-control,.lc-filter-tools .lc-filter,.lc-filter-tools .lc-filter-reset,body.lc-theme-active .modal__button{font-weight:500;font-weight:var(--lc-weight-control,500)}" +
            ".lc-category-grid .lc-choice .lc-choice__label{font-size:var(--lc-font-size-category,.92em);font-weight:500;font-weight:var(--lc-weight-control,500);overflow-wrap:normal;word-break:normal}" +
            ".lc-category-grid .lc-choice--long .lc-choice__label{font-size:var(--lc-font-size-category-long,.76em)}" +
            ".lc-rating{font-weight:600;font-weight:var(--lc-weight-rating,600);font-variant-numeric:tabular-nums}" +
            ".lc-card__meta,.lc-subtitle,.lc-description,.lc-meta,.lc-rec-hint,.lc-rec-reason,.lc-editor-hint,.lc-search-status,.lc-search-history__title{font-weight:400;font-weight:var(--lc-weight-regular,400);color:var(--lc-text-secondary,rgba(255,255,255,.66))}" +
            ".lc-card__meta{font-size:var(--lc-font-size-secondary,.75em)}" +
            ".lc-card--wide .lc-card__title{font-size:.92em}" +
            ".lc-card--continue .lc-card__meta{font-size:.82em}" +
            "@media screen and (max-width:800px){body.lc-theme-active,.lc,.lc-editor-layer,.lc-home-wait{--lc-font-size-hero:2.3em}" +
            "}" +
            ".lc:not(.lc-inner) .lc-hero{height:70vh;min-height:28em;max-height:54em}" +
            ".lc:not(.lc-inner) .lc-hero__shade{background:linear-gradient(90deg,rgba(8,9,13,.96),rgba(8,9,13,.72) 36%,rgba(8,9,13,.08) 80%),linear-gradient(0deg,#090b12,rgba(9,11,18,.75) 13%,transparent 55%),linear-gradient(180deg,rgba(7,8,12,.25),transparent 30%)}" +
            ".lc-hero__logo{display:block;max-width:80%;max-height:6em;object-fit:contain;object-position:left bottom}" +
            ".lc-hero__metadata{display:flex;align-items:center;gap:.8em;margin-top:.7em}" +
            ".lc-hero__metadata .lc-meta{margin:0}" +
            ".lc-hero__rating .lc-rating{position:static;display:inline-block;font-size:.85em}" +
            ".lc-hero__actions{display:flex;gap:.65em}" +
            ".lc-hero__actions .lc-button{min-width:7em;text-align:center}" +
            ".lc-continue-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);display:flex;align-items:center;justify-content:center;width:2.6em;height:2.6em;padding-left:.15em;border-radius:50%;background:rgba(13,17,25,.66);border:1px solid rgba(255,255,255,.55);opacity:0;transition:opacity .2s ease}" +
            ".lc-card--continue.focus .lc-continue-play{opacity:1}" +
            ".lc-card--ranked{padding-left:2.6em;width:12.7em}" +
            ".lc-rank{position:absolute;z-index:1;left:0;bottom:.22em;font-size:6.5em;font-weight:700;line-height:1;color:rgba(230,239,255,.38);text-shadow:0 .05em .12em rgba(0,0,0,.5);pointer-events:none}" +
            ".lc-card--ranked .lc-poster{z-index:2}" +
            ".lc-mood-card{display:inline-flex;vertical-align:top;flex-direction:column;align-items:center;justify-content:center;gap:.5em;width:12em;height:7em;margin-right:.95em;border:1px solid rgba(255,255,255,.28);border-radius:1.2em;background:linear-gradient(145deg,rgba(var(--lc-mood-color),.48),rgba(23,26,36,.85));box-shadow:inset 0 1px rgba(255,255,255,.3),0 0 .8em rgba(var(--lc-mood-color),.35);transition:transform .22s ease,box-shadow .22s ease}" +
            ".lc-mood-card svg{width:2em;height:2em;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}" +
            ".lc-mood-card.focus{transform:scale(1.04);border-color:#fff;box-shadow:0 0 0 1px #fff,0 0 1.2em rgba(var(--lc-mood-color),.7)}" +
            ".lc:not(.lc-inner) .lc-card{transition:transform .22s ease}" +
            ".lc:not(.lc-inner) .lc-card.focus{transform:scale(1.04);animation:none}" +
            ".lc:not(.lc-inner) .lc-hero__next{position:absolute;top:0;right:0;bottom:0;left:0;background-size:cover;background-position:center 25%;opacity:0;transition:opacity .65s ease;pointer-events:none}" +
            ".lc:not(.lc-inner) .lc-hero__next.is-visible{opacity:1}" +
            "body.lc-motion-off .lc-hero__next{transition:none!important}" +
            "@media (prefers-reduced-motion:reduce){.lc-hero__next{transition:none!important}" +
            "}" +
            "body.lc-detail-active .full-start-new__body{background:transparent!important;border:0!important;box-shadow:none!important;padding:1.2em 0 2em!important;align-items:flex-end}" +
            "body.lc-detail-active .full-start-new__left{width:14.45em;margin-right:2.6em}" +
            "body.lc-detail-active .full-start-new__poster,body.lc-detail-active .full-start-new__img{border-radius:1.2em}" +
            "body.lc-detail-active .full-start__background.loaded{opacity:.32;filter:saturate(.7);-webkit-mask-image:linear-gradient(135deg,transparent 4%,#000 48%,transparent 100%);mask-image:linear-gradient(135deg,transparent 4%,#000 48%,transparent 100%)}" +
            "body.lc-detail-active .full-start__background.loaded.dim{opacity:.16}" +
            "body.lc-detail-active .full-start-new__head{display:flex;align-items:center;gap:.65em;flex-wrap:wrap;font-size:1em;color:rgba(255,255,255,.72);margin-bottom:.8em}" +
            "body.lc-detail-active .lc-detail-kind,body.lc-detail-active .full-start__pg,body.lc-detail-active .full-start__status,body.lc-detail-active .full-start__rate:not(.lc-detail-native-rating){display:inline-flex;align-items:center;padding:.34em .7em;border:1px solid rgba(220,233,255,.26);border-radius:999px;background:rgba(28,32,42,.72);box-shadow:inset 0 1px rgba(255,255,255,.2),0 0 .65em rgba(130,190,255,.15);color:#fff}" +
            "body.lc-detail-active .full-start-new__title{font-size:3.2em;line-height:1.12;letter-spacing:-.025em}" +
            "body.lc-detail-active .lc-detail-logo{display:none;max-width:80%;max-height:5.8em;object-fit:contain;object-position:left bottom;margin:0 0 .8em}" +
            "body.lc-detail-active .lc-detail-logo.is-ready{display:block}" +
            "body.lc-detail-active .lc-detail-title-hidden{display:none!important}" +
            "body.lc-detail-active .full-start-new__tagline{font-size:1.25em;color:rgba(255,255,255,.72);margin:.4em 0 1em}" +
            "body.lc-detail-active .full-start-new__rate-line{margin-bottom:1em;gap:.55em;flex-wrap:wrap}" +
            "body.lc-detail-active .full-start-new__rate-line>*{margin:0!important}" +
            "body.lc-detail-active .lc-detail-native-rating{display:none!important}" +
            "body.lc-detail-active .lc-detail-rating{display:inline-flex;align-items:center;gap:.4em}" +
            "body.lc-detail-active .lc-detail-rating .lc-rating{position:static;display:inline-flex;align-items:center;font-size:.95em}" +
            "body.lc-detail-active .lc-detail-rating-source{font-size:.75em;color:rgba(255,255,255,.7)}" +
            "body.lc-detail-active .full-start-new__details{margin:.1em 0 .9em;font-size:1em;color:rgba(255,255,255,.8)}" +
            "body.lc-detail-active .full-start-new__split{opacity:.5}" +
            "body.lc-detail-active .full-start-new__buttons{display:flex;align-items:center;flex-wrap:wrap;gap:.55em}" +
            "body.lc-detail-active .full-start-new__buttons .full-start__button{width:3.5em;height:3.5em;min-width:3.5em;margin:0!important;padding:.85em;border-radius:50%;border:1px solid rgba(220,232,255,.32);background:linear-gradient(145deg,rgba(113,125,149,.4),rgba(22,25,34,.78));box-shadow:inset 0 1px rgba(255,255,255,.3),0 0 .8em rgba(130,190,255,.24);transition:transform .2s ease,box-shadow .2s ease,background .2s ease}" +
            "body.lc-detail-active .full-start-new__buttons .full-start__button.focus{transform:scale(1.04);color:#fff;background:linear-gradient(145deg,rgba(145,164,194,.58),rgba(42,49,65,.92));box-shadow:0 0 0 1px rgba(255,255,255,.9),0 0 1em rgba(160,207,255,.55)}" +
            "body.lc-detail-active .lc-taste-button.is-selected svg{fill:#fa79a3;stroke:#fa79a3;filter:drop-shadow(0 0 .25em rgba(250,121,163,.85))}" +
            "body.lc-detail-active .full-start-new__reactions{gap:.35em;min-height:0;margin:0 0 1em}" +
            "body.lc-detail-active .full-start-new__reactions>div{padding:0}" +
            "body.lc-detail-active .reaction{padding:.35em .6em;border:1px solid rgba(255,255,255,.18);background:rgba(25,28,37,.58);box-shadow:inset 0 1px rgba(255,255,255,.14);transition:transform .2s ease,box-shadow .2s ease}" +
            "body.lc-detail-active .reaction--voted,body.lc-detail-active .reaction:hover{box-shadow:inset 0 1px rgba(255,255,255,.3),0 0 .8em rgba(160,207,255,.42)}" +
            "body.lc-detail-active .reaction:active{transform:scale(.96)}" +
            "body.lc-detail-active .lc-detail-nav{position:relative;display:flex;gap:.15em;width:max-content;max-width:100%;overflow-x:auto;margin-top:1.4em;padding:.3em;border:1px solid rgba(230,242,255,.25);border-radius:999px;background:rgba(28,33,45,.7);box-shadow:inset 0 1px rgba(255,255,255,.25),0 0 .8em rgba(130,190,255,.22)}" +
            "body.lc-detail-active .lc-detail-nav__indicator{position:absolute;top:.3em;bottom:.3em;left:0;width:0;opacity:0;border-radius:999px;background:rgba(190,210,239,.28);border:1px solid rgba(230,242,255,.45);transition:transform .22s ease,width .22s ease,opacity .16s ease;pointer-events:none}" +
            "body.lc-detail-active .lc-detail-nav__item{position:relative;z-index:1;flex:none;padding:.6em .8em;border-radius:999px;font-weight:500;white-space:nowrap}" +
            "body.lc-detail-active .lc-detail-nav__item.focus{background:rgba(180,204,238,.18);color:#fff}" +
            "body.lc-detail-active .full-descr__left{display:grid;grid-template-columns:minmax(0,2fr) minmax(13em,1fr);gap:1em 3em}" +
            "body.lc-detail-active .full-descr__text{width:auto;max-height:none;mask-image:none;line-height:1.5}" +
            "body.lc-detail-active .full-descr__details{align-content:start;margin:0;gap:1.2em;flex-direction:column}" +
            "body.lc-detail-active .full-descr__details>*{margin:0}" +
            "body.lc-detail-active .full-descr__tags{grid-column:1/-1;margin:.3em 0 0;gap:.5em}" +
            "body.lc-detail-active .full-descr__tags>*{margin:0}" +
            "body.lc-detail-active .tag-count{border-radius:999px;border:1px solid rgba(225,237,255,.25);background:rgba(37,43,56,.68);box-shadow:inset 0 1px rgba(255,255,255,.18)}" +
            "body.lc-detail-active .tag-count.focus{background:rgba(115,142,180,.55);color:#fff;box-shadow:0 0 .8em rgba(160,207,255,.5)}" +
            "body.lc-detail-active .full-person{display:flex;flex-direction:column;align-items:flex-start;width:8.5em;padding:0;margin-right:1em;background:transparent;color:#fff;transition:transform .22s ease}" +
            "body.lc-detail-active .full-person__photo{width:8.5em;height:10.6em;border-radius:1em;margin:0 0 .65em;background:#252b36}" +
            "body.lc-detail-active .full-person__photo img{width:100%;height:100%;object-fit:cover}" +
            "body.lc-detail-active .full-person__name{font-size:1em;font-weight:550;line-height:1.25}" +
            "body.lc-detail-active .full-person__role{font-size:.8em;margin-top:.3em;color:rgba(255,255,255,.62)}" +
            "body.lc-detail-active .full-person.focus{transform:scale(1.04);background:transparent;color:#fff}" +
            "body.lc-detail-active .full-person.focus .full-person__photo{box-shadow:0 0 0 2px #fff,0 0 1em rgba(160,207,255,.55)}" +
            "body.lc-detail-active .lc-detail-card .card__view{position:relative;border-radius:1em;overflow:hidden}" +
            "body.lc-detail-active .lc-detail-card .card__vote,body.lc-detail-active .lc-detail-card .card__type{display:none}" +
            "body.lc-detail-active .lc-detail-card.focus{transform:scale(1.04);transition:transform .22s ease}" +
            "body.lc-detail-active .lc-detail-card.focus .card__view{box-shadow:0 0 0 2px #fff,0 0 1em rgba(160,207,255,.5)}" +
            "@media screen and (max-width:800px){body.lc-detail-active .full-start-new__left{width:30%;margin-right:1.5em}" +
            "body.lc-detail-active .full-descr__left{grid-template-columns:1fr}" +
            "body.lc-detail-active .full-descr__tags{grid-column:auto}" +
            "}" +
            "@media (prefers-reduced-motion:reduce){body.lc-detail-active .lc-detail-nav__indicator,body.lc-detail-active .full-person,body.lc-detail-active .full-start__button{transition:none!important}" +
            "}" +
            "body.lc-detail-active .background{opacity:.42}" +
            "body.lc-detail-active .tag-count__count{background:rgba(255,255,255,.1);color:#fff;border-radius:999px}" +
            "body.lc-detail-active .tag-count:before{content:\"\";display:block;width:1em;height:1em;margin-left:.55em;background:center/contain no-repeat url(\"data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23e5efff%22 stroke-width=%221.7%22 stroke-linecap=%22round%22 stroke-linejoin=%22round%22%3E%3Cpath d=%22M4 4h7l9 9-7 7-9-9z%22/%3E%3Ccircle cx=%228%22 cy=%228%22 r=%221%22/%3E%3C/svg%3E\")}" +
            "body.lc-detail-active .lc-detail-card .lc-taste-badge{pointer-events:none}" +
            "body.lc-detail-active .full-start-new{padding-bottom:1.5em}" +
            "body.lc-detail-active .full-start-new__body{padding-bottom:.8em!important}" +
            "body.lc-detail-active .full-start-new__poster{border:1px solid rgba(255,215,225,.72);box-shadow:inset 0 1px rgba(255,255,255,.4),0 0 .85em rgba(255,138,169,.68),0 0 1.8em rgba(221,92,155,.3)}" +
            "body.lc-detail-active .lc-detail-kind,body.lc-detail-active .full-start__pg,body.lc-detail-active .full-start__status,body.lc-detail-active .full-start__rate:not(.lc-detail-native-rating),body.lc-detail-active .full-start-new__details>span:not(.full-start-new__split),body.lc-detail-active .lc-detail-rating-source{display:inline-flex;align-items:center;gap:.35em;padding:.35em .7em;border:1px solid rgba(225,237,255,.44);border-radius:999px;background:linear-gradient(145deg,rgba(98,109,130,.42),rgba(22,25,34,.78));box-shadow:inset 0 1px rgba(255,255,255,.32),0 0 .7em rgba(164,205,255,.42),0 0 1.5em rgba(108,158,240,.15);color:#fff}" +
            "body.lc-detail-active .lc-detail-kind svg{width:1em;height:1em;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}" +
            "body.lc-detail-active .full-start-new__split{display:none}" +
            "body.lc-detail-active .full-start-new__details{gap:.5em}" +
            "body.lc-detail-active .full-start-new__details>span:not(.full-start-new__split){margin:0;font-size:.88em}" +
            "body.lc-detail-active .full-start-new__buttons .full-start__button{border-color:rgba(222,235,255,.48);box-shadow:inset 0 1px rgba(255,255,255,.42),0 0 .8em rgba(164,205,255,.42),0 0 1.5em rgba(108,158,240,.15)}" +
            "body.lc-detail-active .full-start-new__buttons .button--play,body.lc-detail-active .full-start-new__buttons .lc-detail-trailer{display:inline-flex;align-items:center;justify-content:center;gap:.6em;width:auto;min-width:8em;padding:.7em 1.2em;border-radius:999px}" +
            "body.lc-detail-active .full-start-new__buttons .button--play span,body.lc-detail-active .full-start-new__buttons .lc-detail-trailer span{display:inline!important;font-size:1em;white-space:nowrap}" +
            "body.lc-detail-active .lc-detail-trailer svg{fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}" +
            "body.lc-detail-active .full-start-new__buttons .full-start__button.focus{box-shadow:0 0 0 1px rgba(255,255,255,.9),inset 0 1px rgba(255,255,255,.65),0 0 1em rgba(175,216,255,.8),0 0 2em rgba(130,178,255,.35)}" +
            "body.lc-detail-active .reaction{border-color:rgba(225,237,255,.3);box-shadow:inset 0 1px rgba(255,255,255,.25),0 0 .7em rgba(164,205,255,.32)}" +
            "body.lc-detail-active .reaction--voted,body.lc-detail-active .reaction:hover{box-shadow:inset 0 1px rgba(255,255,255,.4),0 0 1em rgba(175,216,255,.65)}" +
            "body.lc-detail-active .lc-detail-nav{margin-top:.7em;border-color:rgba(225,237,255,.42);box-shadow:inset 0 1px rgba(255,255,255,.35),0 0 .9em rgba(164,205,255,.45),0 0 1.8em rgba(108,158,240,.16)}" +
            "body.lc-detail-active .lc-detail-nav__indicator{box-shadow:inset 0 1px rgba(255,255,255,.45),0 0 .8em rgba(175,216,255,.5)}" +
            "body.lc-detail-active .tag-count{border-color:rgba(225,237,255,.38);box-shadow:inset 0 1px rgba(255,255,255,.26),0 0 .7em rgba(164,205,255,.35)}" +
            "body.lc-detail-active .full-person__photo{box-shadow:inset 0 1px rgba(255,255,255,.3),0 0 .8em rgba(164,205,255,.35)}" +
            "body.lc-detail-active .lc-detail-card .card__view{border:1px solid rgba(225,237,255,.42);box-shadow:inset 0 1px rgba(255,255,255,.3),0 0 .8em rgba(164,205,255,.4)}" +
            "body.lc-detail-active .lc-detail-card.focus .card__view{box-shadow:0 0 0 2px #fff,0 0 1em rgba(175,216,255,.75)}" +
            "@supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){body.lc-detail-active .lc-detail-kind,body.lc-detail-active .full-start__status,body.lc-detail-active .full-start-new__details>span:not(.full-start-new__split),body.lc-detail-active .full-start-new__buttons .full-start__button,body.lc-detail-active .reaction,body.lc-detail-active .lc-detail-nav,body.lc-detail-active .tag-count{-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}" +
            "}" +
            "body.lc-detail-active.lc-reduce-blur .lc-detail-kind,body.lc-detail-active.lc-reduce-blur .full-start__status,body.lc-detail-active.lc-reduce-blur .full-start-new__details>span,body.lc-detail-active.lc-reduce-blur .full-start-new__buttons .full-start__button,body.lc-detail-active.lc-reduce-blur .reaction,body.lc-detail-active.lc-reduce-blur .lc-detail-nav,body.lc-detail-active.lc-reduce-blur .tag-count{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
            "body.lc-detail-active{background-color:#0B0C10}" +
            "body.lc-detail-active .background{opacity:0!important}" +
            "body.lc-detail-active .full-start__background.loaded{left:26%;width:74%;opacity:.48;filter:saturate(.7);-webkit-mask-image:linear-gradient(to right,transparent 0%,#000 38%),linear-gradient(to bottom,#000 38%,transparent 100%);-webkit-mask-composite:source-in;mask-image:linear-gradient(to right,transparent 0%,#000 38%),linear-gradient(to bottom,#000 38%,transparent 100%);mask-composite:intersect}" +
            "body.lc-detail-active .full-start__background.loaded.dim{opacity:.2}" +
            "body.lc-detail-active .full-start-new{padding-left:3.5vw;padding-right:3.5vw}" +
            "body.lc-detail-active .full-start-new__left{width:15.5vw;flex:0 0 15.5vw;margin-right:38px}" +
            "body.lc-detail-active .full-start-new__poster{border:1px solid rgba(255,255,255,.2);box-shadow:none}" +
            "body.lc-detail-active .full-start-new__poster .card__type{display:none!important}" +
            "body.lc-detail-active .lc-detail-kind{box-shadow:inset 0 1px rgba(255,255,255,.16)}" +
            "body.lc-detail-active .lc-detail-rating-source,body.lc-detail-active .full-start__pg,body.lc-detail-active .full-start__status,body.lc-detail-active .full-start__rate:not(.lc-detail-native-rating),body.lc-detail-active .full-start-new__details>span:not(.full-start-new__split){padding:0;border:0;border-radius:0;background:none;box-shadow:none;color:rgba(255,255,255,.76);-webkit-backdrop-filter:none;backdrop-filter:none}" +
            "body.lc-detail-active .full-start-new__details{gap:.65em}" +
            "body.lc-detail-active .full-start-new__details>span:not(.full-start-new__split){font-size:.95em}" +
            "body.lc-detail-active .full-start-new__buttons .full-start__button,body.lc-detail-active .full-start-new__buttons .lc-taste-button.is-selected{order:4;display:inline-flex;align-items:center;justify-content:center;width:2.55em;height:2.55em;min-width:2.55em;padding:.6em;border:1px solid rgba(220,232,255,.3);border-radius:50%;background:rgba(42,46,57,.66);box-shadow:inset 0 1px rgba(255,255,255,.16);transition:transform .22s ease,box-shadow .22s ease,background .22s ease}" +
            "body.lc-detail-active .full-start-new__buttons .button--play{order:0;width:auto;min-width:6.5em;padding:.55em 1em;border-radius:999px;background:linear-gradient(145deg,rgba(168,195,225,.55),rgba(83,100,127,.56));color:#fff}" +
            "body.lc-detail-active .full-start-new__buttons .lc-detail-trailer{order:1;width:auto;min-width:6.5em;padding:.55em 1em;border-radius:999px}" +
            "body.lc-detail-active .full-start-new__buttons .lc-taste-button{order:2}" +
            "body.lc-detail-active .full-start-new__buttons .button--book{order:3}" +
            "body.lc-detail-active .full-start-new__buttons .full-start__button.focus,body.lc-detail-active .full-start-new__buttons .lc-taste-button.is-selected.focus{background:rgba(111,134,168,.72);box-shadow:inset 0 1px rgba(255,255,255,.55),0 0 0 1px rgba(255,255,255,.85),0 0 .85em rgba(160,207,255,.58);color:#fff}" +
            "body.lc-detail-active .lc-taste-button svg,body.lc-detail-active .lc-taste-button.focus:not(.is-selected) svg{fill:none;stroke:rgba(255,255,255,.9);filter:none}" +
            "body.lc-detail-active .lc-taste-button.is-selected svg{fill:#fa79a3;stroke:#fa79a3;filter:none}" +
            "body.lc-detail-active .full-start-new__reactions{gap:.3em}" +
            "body.lc-detail-active .reaction{padding:.26em .48em;box-shadow:inset 0 1px rgba(255,255,255,.12)}" +
            "body.lc-detail-active .reaction__icon{width:1.28em;height:1.28em}" +
            "body.lc-detail-active .reaction__count{font-size:.88em}" +
            "body.lc-detail-active .reaction--voted{box-shadow:inset 0 1px rgba(255,255,255,.2)}" +
            "body.lc-detail-active .lc-detail-nav{background:linear-gradient(160deg,rgba(103,112,130,.38),rgba(27,30,39,.78) 55%,rgba(15,17,23,.88));border:1px solid rgba(255,255,255,.24);box-shadow:inset 0 1px rgba(255,255,255,.24)}" +
            "body.lc-detail-active .lc-detail-nav__indicator{box-shadow:inset 0 1px rgba(255,255,255,.3)}" +
            "body.lc-detail-active .lc-detail-nav__item.is-current{background:rgba(190,210,239,.28);box-shadow:inset 0 1px rgba(255,255,255,.35)}" +
            "body.lc-detail-active .tag-count,body.lc-detail-active .full-person__photo,body.lc-detail-active .lc-detail-card .card__view{box-shadow:inset 0 1px rgba(255,255,255,.14)}" +
            "body.lc-detail-active .full-person.focus .full-person__photo,body.lc-detail-active .lc-detail-card.focus .card__view{box-shadow:0 0 0 2px #fff,0 0 .8em rgba(160,207,255,.5)}" +
            "body.lc-detail-active .full-descr{padding-left:3.5vw;padding-right:3.5vw}" +
            "body.lc-detail-active .full-descr__text{font-size:1.05em;line-height:1.5;font-weight:400}" +
            "@media screen and (max-width:800px){body.lc-detail-active .full-start-new__left{width:30%;flex:0 0 30%;margin-right:1.5em}" +
            "}" +
            "@media screen and (max-width:480px){body.lc-detail-active .full-start-new__left{width:auto;flex:none;margin:0}" +
            "body.lc-detail-active .full-start-new__body{display:block}" +
            "body.lc-detail-active .full-start-new__right{margin:0;padding:1em 0;background:none}" +
            "}" +
            "body.lc-detail-active .full-descr{display:grid;grid-template-columns:minmax(0,2.4fr) minmax(0,1fr);align-items:start;gap:2.2em}" +
            "body.lc-detail-active .full-descr__left{min-width:0;grid-template-columns:minmax(0,2fr) minmax(10em,1fr);gap:1em 2em}" +
            "body.lc-detail-active .full-descr__details{border-left:1px solid rgba(255,255,255,.13);padding-left:1.5em;gap:.65em}" +
            "body.lc-detail-active .full-descr__info{display:grid;grid-template-columns:minmax(5em,1fr) minmax(0,1fr);gap:.6em;align-items:baseline}" +
            "body.lc-detail-active .full-descr__info-name{font-size:.85em;margin:0;color:rgba(255,255,255,.62)}" +
            "body.lc-detail-active .full-descr__info-body{font-size:.9em;color:rgba(255,255,255,.9);line-height:1.35}" +
            "body.lc-detail-active .lc-detail-cast{min-width:0;border-left:1px solid rgba(255,255,255,.13);padding-left:1.5em}" +
            "body.lc-detail-active .lc-detail-cast__title{font-size:1.1em;font-weight:600;margin-bottom:.6em}" +
            "body.lc-detail-active .lc-detail-cast__list{display:flex;gap:.6em}" +
            "body.lc-detail-active .lc-detail-cast__person{flex:1;min-width:0;text-align:center}" +
            "body.lc-detail-active .lc-detail-cast__person img{display:block;width:100%;aspect-ratio:1/1;object-fit:cover;border:1px solid rgba(255,255,255,.22);border-radius:.7em;background:#252b36}" +
            "body.lc-detail-active .lc-detail-cast__name{font-size:.75em;line-height:1.25;margin-top:.4em;overflow-wrap:normal;word-break:normal}" +
            "body.lc-detail-active .items-line__title{letter-spacing:-.025em}" +
            "body.lc-detail-active .full-start-new__right{min-width:0}" +
            "body.lc-detail-active .full-start-new__buttons{gap:.5em}" +
            "body.lc-detail-active .full-start-new__reactions{margin-bottom:.8em}" +
            "@media screen and (max-width:1000px){body.lc-detail-active .full-descr{grid-template-columns:1fr}" +
            "body.lc-detail-active .lc-detail-cast{border:0;padding:0;max-width:28em}" +
            "}" +
            "@media screen and (max-width:600px){body.lc-detail-active .full-descr__left{grid-template-columns:1fr}" +
            "body.lc-detail-active .full-descr__details{border:0;padding:0}" +
            "body.lc-detail-active .full-descr__tags{grid-column:auto}" +
            "}" +
            "body.lc-detail-active .lc-detail-cast__role{font-size:.68em;color:rgba(255,255,255,.55);line-height:1.25;margin-top:.25em}" +
            "body.lc-detail-active .lc-detail-cast__person img{box-shadow:inset 0 1px rgba(255,255,255,.15)}" +
            "body.lc-detail-active .full-start-new__buttons .button--reaction,body.lc-detail-active .full-start-new__buttons .lc-detail-trailer{display:none!important}" +
            "body.lc-detail-active .lc-detail-kind,body.lc-detail-active .full-start-new__buttons .full-start__button,body.lc-detail-active .full-start-new__buttons .lc-taste-button.is-selected,body.lc-detail-active .full-start-new__reactions .reaction,body.lc-detail-active .lc-detail-nav,body.lc-detail-active .tag-count,body.lc-detail-active .full-start-new__poster,body.lc-detail-active .full-person__photo,body.lc-detail-active .lc-detail-cast__person img,body.lc-detail-active .lc-detail-card .card__view{border-color:rgba(220,233,255,.42);box-shadow:inset 0 1px rgba(235,245,255,.3),0 0 .8em rgba(130,190,255,.36),0 0 1.6em rgba(108,158,240,.15)}" +
            "body.lc-detail-active .full-start-new__buttons .full-start__button.focus,body.lc-detail-active .full-start-new__buttons .lc-taste-button.is-selected.focus,body.lc-detail-active .full-start-new__reactions .reaction.focus,body.lc-detail-active .tag-count.focus,body.lc-detail-active .full-person.focus .full-person__photo,body.lc-detail-active .lc-detail-card.focus .card__view{border-color:rgba(255,255,255,.9);box-shadow:inset 0 1px rgba(255,255,255,.55),0 0 0 1px rgba(255,255,255,.8),0 0 1em rgba(175,216,255,.7),0 0 1.8em rgba(108,158,240,.25)}" +
            "body.lc-detail-active .full-start-new__reactions .reaction.focus{background:rgba(106,132,169,.58);color:#fff;transform:scale(1.04)}" +
            "body.lc-detail-active .lc-detail-nav__indicator{box-shadow:inset 0 1px rgba(255,255,255,.5),0 0 .7em rgba(175,216,255,.5)}" +
            "body.lc-detail-active .lc-detail-reaction{cursor:pointer;transition:transform .2s ease,box-shadow .2s ease,background .2s ease}" +
            "body.lc-detail-active .lc-detail-tab-hidden{display:none!important}" +
            "body.lc-detail-active .lc-detail-trailers{padding:.8em 0 1.2em}" +
            "body.lc-detail-active .lc-detail-trailers__title{font-size:1.15em;font-weight:600;margin-bottom:.6em}" +
            "body.lc-detail-active .lc-detail-trailers__open{display:inline-flex;padding:.65em 1em;border:1px solid rgba(220,233,255,.42);border-radius:999px;background:rgba(42,46,57,.7);box-shadow:inset 0 1px rgba(235,245,255,.3),0 0 .8em rgba(130,190,255,.36)}" +
            "body.lc-detail-active .lc-detail-trailers__open.focus{background:rgba(106,132,169,.58);box-shadow:0 0 0 1px #fff,0 0 1em rgba(175,216,255,.7)}" +
            "@media screen and (min-width:801px){body.lc-detail-active .full-start-new{padding-bottom:.8em}" +
            "body.lc-detail-active .full-start-new__body{padding:.45em 0 .6em!important}" +
            "body.lc-detail-active .full-start-new__left{width:11vw;flex:0 0 11vw;max-width:12em;margin-right:2em}" +
            "body.lc-detail-active .full-start-new__head{margin-bottom:.4em;font-size:.88em}" +
            "body.lc-detail-active .full-start-new__title{font-size:2.4em;margin-bottom:.15em}" +
            "body.lc-detail-active .lc-detail-logo{max-height:3.1em;margin-bottom:.45em}" +
            "body.lc-detail-active .full-start-new__tagline{font-size:1em;margin:.15em 0 .5em}" +
            "body.lc-detail-active .full-start-new__rate-line{margin-bottom:.45em}" +
            "body.lc-detail-active .full-start-new__details{margin:.05em 0 .45em;font-size:.88em}" +
            "body.lc-detail-active .full-start-new__reactions{margin-bottom:.45em}" +
            "body.lc-detail-active .lc-detail-nav{margin-top:.35em;font-size:.88em}" +
            "body.lc-detail-active .full-descr__text{font-size:.92em}" +
            "body.lc-detail-active .items-line__head{margin-bottom:.5em}" +
            "}" +
            "body.lc-detail-active .full-start__background.loaded{top:0;left:22%;width:78%;height:58vh;object-fit:cover;object-position:center 25%}" +
            "body.lc-detail-active .full-start-new__buttons .lc-taste-button.is-selected,body.lc-detail-active .full-start-new__buttons .lc-taste-button:not(.is-selected){order:2}" +
            "body.lc-detail-active .full-start-new__buttons .button--book{order:3}" +
            "body.lc-detail-active .full-start-new__reactions .lc-detail-reaction.reaction--voted{background:linear-gradient(145deg,rgba(132,174,225,.62),rgba(52,77,112,.82));border-color:rgba(222,239,255,.92);box-shadow:inset 0 1px rgba(255,255,255,.6),0 0 0 1px rgba(204,230,255,.6),0 0 1em rgba(130,190,255,.8)}" +
            "body.lc-detail-active .full-start-new__reactions .lc-detail-reaction.reaction--voted.focus{background:linear-gradient(145deg,rgba(162,202,245,.78),rgba(67,94,132,.9));box-shadow:inset 0 1px rgba(255,255,255,.75),0 0 0 1px #fff,0 0 1.3em rgba(160,207,255,.95)}" +
            "body.lc-detail-active{background-color:#090b12;background-image:radial-gradient(ellipse 42em 32em at 13% 7%,rgba(27,107,196,.48),transparent 72%),radial-gradient(ellipse 38em 30em at 80% 12%,rgba(170,51,91,.38),transparent 72%),radial-gradient(ellipse 39em 33em at 36% 58%,rgba(94,57,166,.31),transparent 72%),linear-gradient(145deg,#0b1020,#090a10 65%);background-repeat:no-repeat;background-size:100% 100%}" +
            ".lc:not(.lc-inner) .lc-hero{background:transparent}" +
            ".lc:not(.lc-inner) .lc-hero__frames{position:absolute;top:0;right:0;bottom:0;left:0;opacity:.85;-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 48%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0%,#000 48%,transparent 100%)}" +
            ".lc:not(.lc-inner) .lc-hero__shade{background:linear-gradient(90deg,rgba(8,9,13,.96),rgba(8,9,13,.72) 36%,rgba(8,9,13,.08) 80%),linear-gradient(180deg,rgba(7,8,12,.25),transparent 30%);-webkit-mask-image:linear-gradient(to bottom,#000 0%,#000 48%,transparent 100%);mask-image:linear-gradient(to bottom,#000 0%,#000 48%,transparent 100%)}" +
            "@supports not ((-webkit-mask-image:linear-gradient(#000,transparent)) or (mask-image:linear-gradient(#000,transparent))){.lc:not(.lc-inner) .lc-hero__shade{background:linear-gradient(90deg,rgba(8,9,13,.96),rgba(8,9,13,.72) 36%,transparent 80%),linear-gradient(to top,#0b1020,transparent 58%)}" +
            "}" +
            "body.lc-detail-active:before{content:\"\";position:fixed;top:0;right:0;bottom:0;left:0;z-index:0;pointer-events:none;background-color:#090b12;background-image:radial-gradient(ellipse 42em 32em at 13% 7%,rgba(27,107,196,.48),transparent 72%),radial-gradient(ellipse 38em 30em at 80% 12%,rgba(170,51,91,.38),transparent 72%),radial-gradient(ellipse 39em 33em at 36% 58%,rgba(94,57,166,.31),transparent 72%),linear-gradient(145deg,#0b1020,#090a10 65%);background-repeat:no-repeat;background-size:100% 100%}" +
            "body.lc-detail-active .full-start-new{position:relative}" +
            "body.lc-detail-active .lc-detail-back{position:absolute;top:.2em;left:.35em;z-index:8;display:flex;align-items:center;justify-content:center;width:2.5em;height:2.5em;padding:.6em;border:1px solid rgba(220,233,255,.4);border-radius:50%;background:linear-gradient(145deg,rgba(103,112,130,.48),rgba(22,25,34,.84));color:#fff;box-shadow:inset 0 1px rgba(235,245,255,.3),0 0 .8em rgba(130,190,255,.32);cursor:pointer;transition:background .2s ease,box-shadow .2s ease}" +
            "body.lc-detail-active .lc-detail-back svg{width:100%;height:100%;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round}" +
            "body.lc-detail-active .lc-detail-back:hover,body.lc-detail-active .lc-detail-back:focus-visible{outline:none;background:rgba(111,134,168,.72);box-shadow:0 0 0 1px rgba(255,255,255,.85),0 0 1em rgba(175,216,255,.7)}" +
            "@media (prefers-reduced-motion:reduce){body.lc-detail-active .lc-detail-back{transition:none}" +
            "}" +
            ".lc-button.focus,.lc-button:hover,.lc-tool.focus,.lc-retry.focus,.lc-history-item.focus,.lc-editor-control.focus,.lc-editor-control:hover,.lc-filter-tools .lc-filter.focus,.lc-card.focus .lc-more,body.lc-theme-active .selectbox-item.focus,body.lc-theme-active .selectbox__text.selector.focus,body.lc-theme-active .settings-folder.focus,body.lc-theme-active .settings-param.focus,body.lc-theme-active .modal__button.focus,body.lc-torrent-active .explorer__files .torrent-filter .simple-button.focus,body.lc-reduce-blur .lc-filter-tools .lc-filter.focus{background:var(--lc-focus-fill);color:#fff;border-color:rgba(235,243,255,.7);box-shadow:inset 0 1px rgba(255,255,255,.6),0 0 0 1px rgba(223,235,255,.25),0 0 1em rgba(160,207,255,.55)}" +
            ".lc-nav:not(.has-indicator) .lc-nav__item.focus{background:var(--lc-focus-fill);color:#fff;box-shadow:inset 0 1px rgba(255,255,255,.6),0 0 .8em rgba(160,207,255,.4)}" +
            "body.lc-theme-active .settings-folder.focus .settings-folder__icon{filter:none}" +
            "@supports ((-webkit-backdrop-filter:blur(1px)) or (backdrop-filter:blur(1px))){.lc-button.focus,.lc-tool.focus,.lc-retry.focus,.lc-history-item.focus,.lc-editor-control.focus,.lc-filter-tools .lc-filter.focus,body.lc-theme-active .selectbox-item.focus,body.lc-theme-active .settings-folder.focus,body.lc-theme-active .settings-param.focus,body.lc-theme-active .modal__button.focus{-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px)}" +
            "}" +
            "body.lc-reduce-blur .lc-button.focus,body.lc-reduce-blur .lc-tool.focus,body.lc-reduce-blur .lc-retry.focus,body.lc-reduce-blur .lc-filter-tools .lc-filter.focus,body.lc-reduce-blur.lc-theme-active .selectbox-item.focus,body.lc-reduce-blur.lc-theme-active .settings-folder.focus,body.lc-reduce-blur.lc-theme-active .settings-param.focus,body.lc-reduce-blur.lc-theme-active .modal__button.focus{-webkit-backdrop-filter:none;backdrop-filter:none;background:var(--lc-focus-fill);color:#fff}" +
            "body.lc-detail-active .full-start-new__left{position:relative}" +
            "body.lc-detail-active .full-start-new__left.lc-with-back{padding-top:4.15em}" +
            "body.lc-detail-active .lc-detail-back{position:absolute;top:0;bottom:auto;left:0;width:2.55em;height:2.55em;min-width:2.55em;box-sizing:border-box;font-family:inherit;font-size:1.3em;line-height:1;margin:0;padding:.6em}" +
            "@media screen and (max-width:600px){.lc-search-layout{display:block;padding-right:1.5em}" +
            ".lc-search-panel{margin-bottom:2em}" +
            ".lc-search-results .lc-grid{grid-template-columns:repeat(2,minmax(0,1fr))}" +
            ".lc-nav{overflow-x:auto;justify-content:flex-start}" +
            "}" +
            "@media (prefers-reduced-motion:reduce){.lc-filter-tools .lc-filter,.lc-filter-clear{transition:none!important}" +
            ".lc-taste-badge,.lc-rating{transition:none!important}" +
            ".lc-search-glow{display:none!important}" +
            ".lc-nav__indicator{transition:none!important}" +
            ".lc-nav__indicator.is-moving:before,.lc-nav__indicator.is-moving:after,.lc-search-key.focus:after{animation:none!important;opacity:0}" +
            ".lc-nav,.lc-nav__item,.lc-tool,.lc-button,.lc-choice,.lc-retry,.lc-search-key,.lc-history-item,.lc-grid .lc-card,.lc-strip .lc-card{transition:none!important}" +
            ".lc-nav__item.focus,.lc-page-next .lc-content,.lc-page-next .lc-hero,.lc-page-prev .lc-content,.lc-page-prev .lc-hero,body.lc-theme-active .selectbox__content,body.lc-theme-active .settings__content,body.lc-theme-active .modal__content,body.lc-theme-active .settings-input__content,.lc-editor-panel{animation:none!important}" +
            "}" +
            "/* Focus is indicated by glass and glow, rather than a solid white ring. */" +
            ".lc-card.focus .lc-poster,.lc-card.focus .lc-more{outline:none;border-color:rgba(195,220,255,.62);box-shadow:inset 0 1px rgba(235,245,255,.38),0 0 .85em rgba(160,207,255,.72),0 0 1.65em rgba(108,158,240,.3),0 .7em 1.5em rgba(0,0,0,.4)}" +
            ".lc-category-grid .lc-choice.focus:nth-child(n){outline:none;border-color:rgba(215,232,255,.6);box-shadow:inset 0 1px rgba(255,255,255,.42),0 0 1.1em rgba(var(--lc-category-color),.75),0 0 1.8em rgba(var(--lc-category-color),.3)}" +
            ".lc-mood-card.focus{outline:none;border-color:rgba(215,232,255,.6);box-shadow:inset 0 1px rgba(255,255,255,.42),0 0 1.1em rgba(var(--lc-mood-color),.75),0 0 1.8em rgba(var(--lc-mood-color),.3)}" +
            ".lc-button.focus,.lc-button:hover,.lc-tool.focus,.lc-retry.focus,.lc-history-item.focus,.lc-editor-control.focus,.lc-editor-control:hover,.lc-filter-tools .lc-filter.focus,.lc-filter-tools .lc-filter-reset:hover,body.lc-theme-active .selectbox-item.focus,body.lc-theme-active .selectbox__text.selector.focus,body.lc-theme-active .settings-folder.focus,body.lc-theme-active .settings-param.focus,body.lc-theme-active .modal__button.focus,body.lc-torrent-active .explorer__files .torrent-filter .simple-button.focus{border-color:var(--lc-focus-edge);box-shadow:var(--lc-focus-light)}" +
            "body.lc-detail-active .full-start-new__buttons .full-start__button.focus,body.lc-detail-active .full-start-new__buttons .lc-taste-button.is-selected.focus,body.lc-detail-active .full-start-new__reactions .reaction.focus,body.lc-detail-active .full-start-new__reactions .lc-detail-reaction.reaction--voted.focus,body.lc-detail-active .tag-count.focus,body.lc-detail-active .full-person.focus .full-person__photo,body.lc-detail-active .lc-detail-card.focus .card__view,body.lc-detail-active .lc-detail-trailers__open.focus,body.lc-detail-active .lc-detail-back:hover,body.lc-detail-active .lc-detail-back:focus-visible{border-color:rgba(215,232,255,.6);box-shadow:inset 0 1px rgba(255,255,255,.48),0 0 .9em rgba(160,207,255,.68),0 0 1.6em rgba(108,158,240,.25)}" +
            "/* The existing low-power setting consistently disables expensive blur. */" +
            "body.lc-reduce-blur .lc,body.lc-reduce-blur .lc *,body.lc-detail-active.lc-reduce-blur .full-start-new,body.lc-detail-active.lc-reduce-blur .full-start-new *{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
            "/* TVs can expose a narrow CSS viewport even on a large landscape screen. */" +
            "body.lc-detail-active.lc-detail-tv .full-descr{display:flex;align-items:flex-start;gap:0}" +
            "body.lc-detail-active.lc-detail-tv .full-descr__left{display:flex;flex:2.4 1 0%;flex-wrap:wrap;min-width:0;gap:0}" +
            "body.lc-detail-active.lc-detail-tv .full-descr__text{flex:2 1 0%;width:auto;min-width:0}" +
            "body.lc-detail-active.lc-detail-tv .full-descr__details{display:flex;flex:1 1 0%;flex-direction:column;min-width:0;margin:0 0 0 2em;border-left:1px solid rgba(255,255,255,.13);padding:0 0 0 1.5em;gap:0}" +
            "body.lc-detail-active.lc-detail-tv .full-descr__details>*+*{margin-top:.65em!important}" +
            "body.lc-detail-active.lc-detail-tv .full-descr__info{display:flex;align-items:baseline;gap:0}" +
            "body.lc-detail-active.lc-detail-tv .full-descr__info-name{flex:0 0 43%;margin:0 .6em 0 0}" +
            "body.lc-detail-active.lc-detail-tv .full-descr__info-body{flex:1 1 auto;min-width:0}" +
            "body.lc-detail-active.lc-detail-tv .full-descr__tags{flex:0 0 100%;max-width:100%;margin:.3em 0 0}" +
            "body.lc-detail-active.lc-detail-tv .lc-detail-cast{flex:1 1 0%;min-width:0;max-width:none;margin-left:2.2em;border-left:1px solid rgba(255,255,255,.13);padding:0 0 0 1.5em}" +
            "body.lc-detail-active.lc-detail-tv .lc-detail-cast__list{display:flex;gap:0;margin:0 -.3em}" +
            "body.lc-detail-active.lc-detail-tv .lc-detail-cast__person{box-sizing:border-box;flex:1 1 0%;min-width:0;padding:0 .3em}" +
            "body.lc-detail-active.lc-detail-tv .lc-detail-cast__person img{height:5.5vw;object-fit:cover}" +
            "@supports (aspect-ratio:1/1){body.lc-detail-active.lc-detail-tv .lc-detail-cast__person img{height:auto;aspect-ratio:1/1}}" +
            "/* Align the description heading with the poster and description text. */" +
            "body.lc-detail-active .lc-detail-description>.items-line__head{padding-left:3.5vw;padding-right:3.5vw}" +
            "body.lc-detail-active .lc-detail-back.focus{outline:none;background:rgba(111,134,168,.72);border-color:rgba(215,232,255,.6);box-shadow:inset 0 1px rgba(255,255,255,.48),0 0 .9em rgba(160,207,255,.68),0 0 1.6em rgba(108,158,240,.25)}" +
            "/* Fade over an opaque frame. Scale covers both edges during the lateral pan. */" +
            ".lc:not(.lc-inner) .lc-hero__image{opacity:1;-webkit-transition:-webkit-transform .65s ease;transition:transform .65s ease}" +
            ".lc:not(.lc-inner) .lc-hero__image.lc-exit-left{-webkit-transform:translateX(-6%) scale(1.12);transform:translateX(-6%) scale(1.12)}" +
            ".lc:not(.lc-inner) .lc-hero__image.lc-exit-right{-webkit-transform:translateX(6%) scale(1.12);transform:translateX(6%) scale(1.12)}" +
            ".lc:not(.lc-inner) .lc-hero__next.lc-from-right,.lc:not(.lc-inner) .lc-hero__next.lc-from-left{-webkit-transition:none;transition:none}" +
            ".lc:not(.lc-inner) .lc-hero__next.lc-from-right{-webkit-transform:translateX(6%) scale(1.12);transform:translateX(6%) scale(1.12)}" +
            ".lc:not(.lc-inner) .lc-hero__next.lc-from-left{-webkit-transform:translateX(-6%) scale(1.12);transform:translateX(-6%) scale(1.12)}" +
            ".lc:not(.lc-inner) .lc-hero__next.is-visible.lc-from-right,.lc:not(.lc-inner) .lc-hero__next.is-visible.lc-from-left{-webkit-transform:translateX(0) scale(1);transform:translateX(0) scale(1);-webkit-transition:-webkit-transform .65s ease,opacity .65s ease;transition:transform .65s ease,opacity .65s ease}" +
            ".lc:not(.lc-inner) .lc-hero__image.lc-slide-reset,.lc:not(.lc-inner) .lc-hero__next.lc-slide-reset{-webkit-transition:none!important;transition:none!important}" +
            "@-webkit-keyframes lc-hero-enter-right{from{opacity:0;-webkit-transform:translateX(12%)}to{opacity:1;-webkit-transform:translateX(0)}}" +
            "@keyframes lc-hero-enter-right{from{opacity:0;transform:translateX(12%)}to{opacity:1;transform:translateX(0)}}" +
            "@-webkit-keyframes lc-hero-enter-left{from{opacity:0;-webkit-transform:translateX(-12%)}to{opacity:1;-webkit-transform:translateX(0)}}" +
            "@keyframes lc-hero-enter-left{from{opacity:0;transform:translateX(-12%)}to{opacity:1;transform:translateX(0)}}" +
            ".lc-hero__content.lc-enter-right{-webkit-animation:lc-hero-enter-right .65s ease both;animation:lc-hero-enter-right .65s ease both}" +
            ".lc-hero__content.lc-enter-left{-webkit-animation:lc-hero-enter-left .65s ease both;animation:lc-hero-enter-left .65s ease both}" +
            "body.lc-motion-off .lc-hero__image,body.lc-motion-off .lc-hero__next{-webkit-transition:none!important;transition:none!important}" +
            "body.lc-motion-off .lc-hero__content{-webkit-animation:none!important;animation:none!important}" +
            "@media (prefers-reduced-motion:reduce){.lc-hero__image,.lc-hero__next{-webkit-transition:none!important;transition:none!important}.lc-hero__content{-webkit-animation:none!important;animation:none!important}}" +
            "/* Keep the selected navigation item visible even if the sliding indicator is unsupported. */" +
            ".lc-nav.has-indicator .lc-nav__item.focus{background:rgba(180,204,238,.18);box-shadow:inset 0 1px rgba(235,245,255,.35),0 0 .65em rgba(160,207,255,.35)}" +
            ".lc-voice{position:fixed;z-index:1000;top:0;right:0;bottom:0;left:0;display:flex;align-items:center;justify-content:center;padding:2em;background:rgba(4,8,18,.84)}" +
            ".lc-voice__card{width:26em;max-width:100%;padding:2.5em;text-align:center;border:1px solid rgba(220,233,255,.26);border-radius:1.6em;background:linear-gradient(145deg,rgba(49,62,86,.97),rgba(17,21,32,.98));box-shadow:inset 0 1px rgba(255,255,255,.22),0 1em 4em rgba(0,0,0,.5),0 0 2em rgba(108,158,240,.2)}" +
            ".lc-voice__icon{display:flex;align-items:center;justify-content:center;width:5em;height:5em;margin:0 auto 1.5em;border-radius:50%;background:rgba(140,184,239,.25);box-shadow:0 0 2em rgba(130,190,255,.45);animation:lc-voice-pulse 1.5s ease-in-out infinite}" +
            ".lc-voice__icon svg{width:2.5em;height:2.5em;fill:none;stroke:#fff;stroke-width:1.7;stroke-linecap:round}" +
            ".lc-voice__title{font-size:1.7em;font-weight:600;overflow-wrap:anywhere}.lc-voice__hint{margin:.65em 0 1.8em;color:rgba(255,255,255,.7)}" +
            ".lc-voice__actions{display:flex;justify-content:center;gap:.7em;flex-wrap:wrap}.lc-voice__actions .selector{padding:.7em 1.25em;border-radius:999px;border:1px solid rgba(220,233,255,.35);background:rgba(75,88,111,.45);cursor:pointer}" +
            ".lc-voice__actions .selector.focus,.lc-voice__actions .selector:hover{background:rgba(145,177,220,.45);border-color:rgba(230,242,255,.8);box-shadow:0 0 1em rgba(160,207,255,.65)}" +
            ".lc-voice--error .lc-voice__icon{animation:none;box-shadow:0 0 1em rgba(130,190,255,.25)}" +
            "@keyframes lc-voice-pulse{0%,100%{box-shadow:0 0 1em rgba(130,190,255,.28)}50%{box-shadow:0 0 2.4em rgba(130,190,255,.65)}}" +
            "body.lc-motion-off .lc-voice__icon{animation:none}@media (prefers-reduced-motion:reduce){.lc-voice__icon{animation:none}}" +
            "/* Cinema sources: retain the provider's selectors, title and native filter bar. */" +
            ".lc-file-grid,.lc-file-options,.lc-source-title,.lc-file-summary{display:none}" +
            "@media(min-width:800px) and (orientation:landscape){" +
            "body.lc-torrent-active .lc-sources{background:radial-gradient(ellipse at 9% 12%,#163d73,transparent 57%),radial-gradient(ellipse at 93% 16%,#482436,transparent 53%),#080b13;min-height:100vh;color:white;font-family:\"Cinema Inter Variable\",\"Cinema Inter\",sans-serif}" +
            ".lc-sources .explorer__left{width:28%;display:block}" +
            ".lc-sources .explorer__files{width:72%}" +
            ".lc-sources .explorer__card{padding:0 1vw 0 4.7vw!important}" +
            ".lc-sources .lc-empty-history{display:none}" +
            ".lc-sources .lc-source-back{font-size:2vw;display:flex;align-items:center;justify-content:center;cursor:pointer;width:4.15vw;height:4.15vw;border:1px solid #d5e8ff66;background:#cbe1ff21;border-radius:100%;margin-right:1.2vw}" +
            ".lc-sources .lc-source-back.focus,.lc-sources .lc-source-back:hover{background:#a2c6fc66;box-shadow:0 0 0 2px #c7e9ff,0 0 1.4vw #7dbdff}" +
            ".lc-sources .lc-source-title{display:flex;align-items:center;font-size:2.65vw;font-weight:680;letter-spacing:-.04em;margin-bottom:2.4vw}" +
            "body.lc-torrent-active .lc-sources .explorer-card{background:none;border:none;box-shadow:none;padding:0;backdrop-filter:none}" +
            ".lc-sources .explorer-card__head{margin:0 0 1.4vw}" +
            ".lc-sources .explorer-card__head-left{width:100%;margin:0}" +
            ".lc-sources .explorer-card__head-img{padding-bottom:0;height:52vh}" +
            ".lc-sources .explorer-card__head-img img{object-fit:cover;border-radius:1.55vw!important}" +
            ".lc-sources .explorer-card__head-body,.lc-sources .explorer-card__genres,.lc-sources .explorer-card__descr{display:none}" +
            ".lc-sources .explorer-card__title{font-size:2.25vw;margin:0;line-height:1.18;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}" +
            ".lc-sources .lc-file-summary{display:block;margin-top:1.15vw;font-size:1.32vw;color:#cad6e9}" +
            ".lc-file-progress{margin:2vw 0 1.25vw;background:#ffffff42;height:.4vw;border-radius:1vw}" +
            ".lc-file-progress i{display:block;position:relative;background:#edf7ff;height:100%;border-radius:1vw;box-shadow:0 0 1vw #80c4ff}" +
            ".lc-file-progress i:after{content:'';position:absolute;right:-.55vw;top:-.4vw;width:1.2vw;height:1.2vw;border-radius:100%;background:white;box-shadow:0 0 1vw #afdfff}" +
            ".lc-sources .explorer__files-head{padding:3vw 3.5vw 0 2vw}" +
            ".lc-sources .explorer__files-head .scroll__content{padding:0}" +
            ".lc-sources .torrent-filter{font-size:1.12vw}" +
            ".lc-sources .torrent-filter .simple-button{border-radius:5em!important}" +
            ".lc-sources .lc-file-options{display:flex;align-items:center;margin:1.55vw 0 1.2vw}" +
            ".lc-file-options .selector,.lc-playing .player-panel .button{color:#fff;border:1px solid rgba(213,232,255,.4);background:linear-gradient(145deg,rgba(86,105,135,.62),rgba(22,30,48,.84));border-radius:5em;box-shadow:inset 0 1px #ffffff38,0 0 1.3vw #599fff22}" +
            ".lc-file-options .selector{font-size:1.34vw;font-weight:550;padding:.71em 1.2em;margin-right:.8vw;cursor:pointer}" +
            ".lc-sources .lc-compact-filters>.scroll{display:none!important}" +
            ".lc-sources .lc-compact-filters .lc-file-options{margin:0 0 1.65vw}" +
            ".lc-file-options .lc-language{margin-left:auto;max-width:26vw;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}" +
            ".lc-file-options .lc-language:after{content:'';display:inline-block;width:.4em;height:.4em;margin:0 .12em .22em .85em;border:solid currentColor;border-width:0 .11em .11em 0;transform:rotate(45deg)}" +
            ".lc-file-options .lc-source-more{position:relative;margin-right:0;letter-spacing:.09em;padding-left:1em;padding-right:.91em}" +
            ".lc-source-more.lc-extra-active:after{content:'';position:absolute;top:.06em;right:.12em;width:.6em;height:.6em;background:#b9e5ff;box-shadow:0 0 .65em #74b6ff;border-radius:50%}" +
            "body.lc-torrent-active.lc-theme-active.selectbox--open:not(.player--viewing) .selectbox:not(.selectbox--fullsize) .selectbox__content{left:auto;right:2.6vw;top:50%;width:32vw;max-height:90vh;transform:translateY(-50%)!important;background:linear-gradient(145deg,rgba(45,63,94,.96),rgba(14,20,35,.97));animation:lc-source-in .22s ease-out}" +
            "@keyframes lc-source-in{from{right:0;opacity:0}to{right:2.6vw;opacity:1}}" +
            "body.lc-torrent-active.lc-motion-off .selectbox__content{animation:none!important}" +
            "@media (prefers-reduced-motion:reduce){body.lc-torrent-active .selectbox__content{animation:none!important}}" +
            ".lc-picked:before{content:'✓';margin-right:.5em}" +
            ".lc-sources .torrent-list{padding:0 3.5vw 0 2vw}" +
            ".lc-sources .explorer__files-body .scroll__content{padding:1.35vw 0 4vw}" +
            ".lc-sources .explorer__files-body .scroll--mask{mask-image:none;-webkit-mask-image:none}" +
            ".lc-sources .lc-file-grid{display:flex;align-items:center;font-size:1.47vw;line-height:1.3;pointer-events:none}" +
            ".lc-file-grid>div{width:23%;padding-right:1vw;box-sizing:border-box}" +
            ".lc-file-grid>div:first-child{width:32%}" +
            ".lc-file-grid>div:nth-child(4){width:19%}" +
            ".lc-file-grid>span{margin-left:auto;font-size:1.65em;font-weight:350}" +
            ".lc-file-grid strong,.lc-file-grid small{display:block;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-weight:520}" +
            ".lc-file-grid small{font-size:.82em;margin-top:.17em;font-weight:440;color:#ccd9ed}" +
            ".lc-sources .lc-file-labels{padding:0 1.9vw;font-size:1.23vw;color:#bdcfe9}" +
            "body.lc-torrent-active .lc-sources .lc-file-row{padding:1.05vw 1.85vw;margin:0 0 .95vw;border-radius:1.55vw;border:1px solid #d5e8ff54;background:linear-gradient(145deg,#5669877d,#161e30c9);box-shadow:inset 0 1px #ffffff35;position:relative}" +
            ".lc-sources .lc-file-row .torrent-item__details,.lc-sources .lc-file-row .torrent-item__ffprobe,.lc-sources .lc-file-row.focus:after{display:none}" +
            "body.lc-torrent-active .lc-sources .lc-file-row .torrent-item__title{font-size:1.01vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#c3d1e5;margin:.2vw 0 0;font-weight:400}" +
            "body.lc-torrent-active .lc-sources .lc-file-row.focus .torrent-item__title{white-space:normal;overflow-wrap:anywhere;color:white}" +
            ".lc-sources .lc-file-row .torrent-item__viewed{right:.35vw;top:.35vw;font-size:.7vw}" +
            "}" +
            "/* Built-in player. The native timeline, buffer, menus and panel visibility stay in control. */" +
            ".lc-playing .player-panel{top:0;pointer-events:none;font-family:\"Cinema Inter Variable\",\"Cinema Inter\",sans-serif;font-size:1.42vw;transform:none;opacity:0;transition:opacity .2s ease;background:linear-gradient(180deg,rgba(4,9,24,.55),transparent 25%,transparent 55%,rgba(4,9,24,.88))}" +
            ".lc-playing .player-panel.panel--visible:not(.panel--footer-open){opacity:1}" +
            ".lc-playing .player-panel__body,.lc-playing .player-panel__line-two{position:absolute;top:0;bottom:0;left:0;right:0;padding:0;margin:0;display:block}" +
            ".lc-playing .player-panel.panel--visible:not(.panel--footer-open) .button,.lc-playing .player-panel.panel--visible .player-panel__timeline,.lc-playing .player-panel__apex>*{pointer-events:auto}" +
            ".lc-playing .player-panel__center{position:absolute;width:auto;top:46%;left:50%;transform:translate(-50%,-50%);align-items:center;margin:0}" +
            ".lc-playing .player-panel .button{display:flex;align-items:center;justify-content:center;box-sizing:border-box;cursor:pointer;margin:0 .36em;width:3em;height:3em;padding:.8em;white-space:nowrap;-webkit-backdrop-filter:blur(16px);backdrop-filter:blur(16px)}" +
            ".lc-playing.lc-fixed-quality .player-panel .player-panel__quality,.lc-playing .player-panel .button.hide,.lc-playing .panel--norewind .lc-skip{display:none!important}" +
            ".lc-playing .player-panel .player-panel__playpause{font-size:1.7em;margin:0 .48em}" +
            ".lc-playing .player-panel .player-panel__playpause:not(.focus){background:linear-gradient(145deg,#687e9dbc,#19263ae6)}" +
            ".lc-playing .player-panel__timeline,.lc-playing .player-panel__line-one,.lc-playing .player-panel__apex{position:absolute;left:4.7vw;right:4.7vw;margin:0}" +
            ".lc-playing .player-panel__timeline{bottom:6vw;height:.41vw;background:#ffffff55;z-index:2}" +
            ".lc-playing .player-panel__position{background:#edf7ff;box-shadow:0 0 .8vw #8cc9ff9c}" +
            ".lc-playing .player-panel__position>div:after{display:block!important;background:white;box-shadow:0 0 1vw #a7d6ff}" +
            ".lc-playing .player-panel__line-one{bottom:2.8vw;font-size:.96em;font-variant-numeric:tabular-nums}" +
            ".lc-playing .player-panel__apex{bottom:14vw;transform:none}" +
            ".lc-playing .player-panel__left,.lc-playing .player-panel__right{position:absolute;bottom:8.6vw;width:auto}" +
            ".lc-playing .player-panel__left{left:4.3vw;bottom:14vw}" +
            ".lc-playing .player-panel__right{right:4.3vw}" +
            ".lc-playing .player-panel__box-buttons{-webkit-backdrop-filter:none!important;background:none!important;box-shadow:none!important;backdrop-filter:none!important;margin:0!important;border:none!important}" +
            ".lc-playing .player-panel .lc-player-back,.lc-playing .player-panel .player-panel__quality{position:absolute;top:2.9vw;left:4.7vw;width:auto;padding:0 1.2em;margin:0}" +
            ".lc-playing .player-panel .lc-player-back span{margin-left:.6em}" +
            ".lc-playing .player-panel .player-panel__quality{top:auto;bottom:calc(100vh - 11.5vw - 3em);left:auto;right:.4vw}" +
            ".lc-playing .player-panel .player-panel__subs,.lc-playing .player-panel .player-panel__tracks{width:auto;padding:0 1.05em}" +
            ".lc-playing .player-panel__tracks{order:-1}" +
            ".lc-playing .player-panel__tracks:after{content:'Озвучка';margin-left:.55em}" +
            ".lc-playing .player-panel__subs:after{content:'Субтитры';margin-left:.55em}" +
            ".lc-playing:not(.lc-fixed-quality) .player-info__values .value--size{display:none}" +
            ".lc-playing .player-panel__tracks .tooltip,.lc-playing .player-panel__subs .tooltip,.lc-playing .player-info__title,.lc-playing .player-info__line{display:none}" +
            ".lc-playing .player-info{pointer-events:none}" +
            "body .lc-playing .player-info .head-backward{display:none!important}" +
            ".lc-playing .player-panel__tv-visible>.player-panel__box-buttons{position:static;transform:none}" +
            ".lc-playing .player-panel .lc-player-back{z-index:2}" +
            ".lc-playing .player-info__values{margin:5vw auto 0;width:fit-content}" +
            ".lc-playing .lc-now{position:absolute;bottom:9.55vw;left:4.7vw;max-width:36vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1.4em;font-weight:650;text-shadow:0 .1em .3em #0009}" +
            ".lc-playing .player-panel .button.focus,.lc-playing .player-panel .button:hover,.lc-file-options .selector.focus,.lc-file-options .selector:hover,body.lc-torrent-active .lc-sources .lc-file-row.focus,body.lc-torrent-active .lc-sources .lc-file-row:hover{color:white!important;background:var(--lc-focus-fill,linear-gradient(145deg,#547fab,#344b70))!important;border-color:var(--lc-focus-edge,#e1f3ff)!important;box-shadow:inset 0 1px 2px #fff9,0 0 0 .12vw #bde5ff,0 0 1.6vw #7cb8ffc9,0 0 3vw #74b0ff55!important}" +
            "body.lc-reduce-blur .lc-playing .button{-webkit-backdrop-filter:none;backdrop-filter:none}" +
            "body.lc-motion-off .lc-playing .player-panel{transition:none}" +
            "@media (prefers-reduced-motion:reduce){.lc-playing .player-panel{transition:none}}" +
            "/* Torrent contents use the original rows, timeline, selection and long press. */" +
            "body.lc-theme-active .modal.lc-files-modal{display:flex;align-items:center;justify-content:center;padding:0;background:rgba(3,8,19,.48)}" +
            "body.lc-theme-active .lc-files-modal .modal__content{width:62vw;max-width:62vw;box-sizing:border-box;padding:2vw;border-radius:2.1vw;background:linear-gradient(135deg,#293f60f5,#131a2bf7 74%);border:1px solid #e2eeff52;box-shadow:0 2vw 6vw #02081599;font-size:1.28vw}" +
            ".lc-files-modal .modal__head{margin:0 0 .7vw 1vw}" +
            ".lc-files-modal .modal__title{font-size:2.1vw;font-weight:650}" +
            ".lc-files-modal .modal__body .scroll__content{max-height:68vh!important}" +
            ".lc-files-modal .torrent-files{padding:1vw}" +
            ".lc-files-modal .torrent-files .selector{background:#ffffff0d;border:1px solid #deedff45;border-radius:1.4vw;padding:.9vw}" +
            ".lc-files-modal .torrent-files .torrent-file{padding:1.4vw 1.3vw 2vw;overflow-wrap:anywhere}" +
            ".lc-files-modal .torrent-files .selector:after,.lc-playing .player-panel .button:after{box-shadow:none;border:0}" +
            ".lc-files-modal .torrent-files .selector.focus,.lc-files-modal .torrent-files .selector:hover{background:var(--lc-focus-fill);border-color:#e2f5ff;box-shadow:0 0 0 .11vw #b9ddff,0 0 1vw #83baff85}" +
            ".lc-files-modal .torrent-serial__img{width:12vw;height:6.75vw;border-radius:.9vw;object-fit:cover}" +
            ".lc-files-modal .torrent-serial__content{min-width:0;padding:.3vw .5vw .3vw 1.3vw}" +
            ".lc-files-modal .torrent-serial__body{max-width:71%}" +
            ".lc-files-modal .torrent-serial__title{font-weight:600;font-size:1.72vw;margin:0}" +
            ".lc-files-modal .torrent-serial__line,.lc-files-modal .torrent-serial__exe{color:#d2e0f3;font-size:1.08vw}" +
            ".lc-files-modal .torrent-serial__line:empty{display:none}" +
            ".lc-files-modal .torrent-serial__size,.lc-files-modal .torrent-file__size{background:#0b152855;border-radius:2em;font-size:1.22vw;padding:.35em .72em}" +
            ".lc-files-modal .torrent-serial__episode{left:1.25vw;top:1.25vw}" +
            ".lc-playing.lc-compact-player .player-panel__left,.lc-playing.lc-compact-player .player-panel__tv-visible .button:not(.player-panel__quality):not(.player-panel__tracks):not(.player-panel__subs):not(.lc-player-more){display:none!important}" +
            ".lc-playing .player-panel .lc-player-more svg{stroke-linecap:round;stroke-width:3.8}" +
            ".lc-playing .player-panel .button:before{display:none!important}" +
            ".lc-playing .player-panel__body,.lc-playing .player-panel__line-two,.lc-playing .player-panel{width:auto!important;max-width:none;box-sizing:border-box;margin:0;padding:0}" +
            ".lc-playing .player-panel{left:0;right:0}" +
            ".lc-playing .player-panel .player-panel__timeline,.lc-playing .player-panel .player-panel__line-one{width:auto;right:4.7vw}" +
            ".lc-playing:not(.lc-show-stats) .player-info__values{display:none!important}" +
            ".lc-playing.lc-show-stats .player-info__values{max-width:62vw;font-size:1.04vw}" +
            ".lc-playing .lc-player-resolution{display:none}" +
            ".lc-playing.lc-fixed-quality .lc-player-resolution{display:flex;align-items:center;position:absolute;top:2.9vw;right:4.7vw;border:1px solid #d5e8ff66;background:linear-gradient(145deg,#566987ad,#101d32cf);padding:0 1.2em;height:3em;border-radius:3em;font-weight:600}" +
            ".lc-playing .player-panel .player-panel__playpause:not(.focus){border-color:#c8e9ff;box-shadow:0 0 0 .08vw #c5e1ff,0 0 1.45vw #86c3ff80}" +
            ".lc-watch-prompt{position:absolute;z-index:90;bottom:7vh;right:4.7vw;padding:1.15vw;max-width:29vw;color:white;background:linear-gradient(135deg,#273e5deb,#121a2af5);border:1px solid #d1e5ff66;border-radius:1.65vw;box-shadow:0 1vw 3vw #01081e80;font:500 1.28vw/1.35 \"Cinema Inter Variable\",sans-serif;text-align:left}" +
            ".lc-watch-prompt img{width:100%;height:10vw;object-fit:cover;border-radius:1vw;margin-bottom:.6vw}" +
            ".lc-watch-prompt strong,.lc-watch-prompt small,.lc-watch-count{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin:.24vw .45vw}" +
            ".lc-watch-prompt small,.lc-watch-count{color:#d6e5fa;font-size:1.09vw}" +
            ".lc-watch-ring{width:1.55vw;height:1.55vw;transform:rotate(-90deg);vertical-align:middle;margin-right:.6vw}" +
            ".lc-watch-count{margin-bottom:1vw}" +
            ".lc-playing .player-next{display:none}" +
            ".lc-playing.player--panel-visible .lc-watch-prompt,.lc-playing .panel--visible~.lc-watch-prompt{bottom:15vw}" +
            ".lc-card--continue .lc-card__meta{white-space:normal}" +
            ".lc-watch-prompt .selector{border-radius:4vw;text-align:center;padding:.72vw 1.5vw;cursor:pointer}" +
            ".lc-watch-prompt .selector.focus,.lc-watch-prompt .selector:hover{box-shadow:0 0 0 .12vw #c9e6ff,0 0 1.3vw #83bfff9c;background:linear-gradient(130deg,#7895be,#405575)}" +
            ".lc-files-modal .lc-watch-mark{color:#dfedff;font-size:1.04vw;margin-top:.32vw;font-weight:550}" +
            ".lc-files-modal .lc-viewed:not(.focus) .torrent-serial__img{opacity:.52}" +
            "/* Cinema Glass home */" +
            ".lc-hero__actions .lc-button{display:flex;align-items:center;justify-content:center;cursor:pointer}" +
            ".lc-hero__actions .lc-hero-play svg{width:1.15em;height:1.15em;margin-right:.55em}" +
            ".lc-hero__actions .lc-button.lc-hero-save{min-width:0;width:2.9em;padding:0}" +
            ".lc-episode-tag{position:absolute;left:1em;top:.85em;border:1px solid #ace4ff99;background:#163858db;border-radius:.65em;color:white;font-size:.81em;padding:.35em .6em}" +
            "@media(min-width:801px) and (orientation:landscape){" +
            ".lc:not(.lc-inner) .lc-hero{height:64vh;min-height:0;max-height:none}" +
            ".lc:not(.lc-inner) .lc-hero__frames{opacity:1;-webkit-mask-image:linear-gradient(black 66%,transparent);mask-image:linear-gradient(black 66%,transparent)}" +
            ".lc:not(.lc-inner) .lc-hero__shade{background:linear-gradient(90deg,#030912ef,rgba(6,15,32,.73) 34%,transparent 77%),linear-gradient(0deg,#070e1c,transparent 30%,transparent 75%,#060c1b66);-webkit-mask-image:linear-gradient(black 75%,transparent);mask-image:linear-gradient(black 75%,transparent)}" +
            ".lc:not(.lc-inner) .lc-hero__content{left:3.55vw;bottom:10vh;width:51vw;max-width:none;font-size:min(1.48vw,2.7vh)}" +
            ".lc:not(.lc-inner) .lc-hero__logo{max-height:12vh;max-width:45vw}" +
            ".lc:not(.lc-inner) .lc-title{font-size:2.56em;line-height:1.05;max-height:2.1em}" +
            ".lc:not(.lc-inner) .lc-eyebrow{display:none}" +
            ".lc:not(.lc-inner) .lc-hero__metadata{margin-top:1.9vh;font-size:.95em}" +
            ".lc-hero__metadata .lc-meta{color:#f3f6fe;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}" +
            ".lc-hero__metadata .lc-hero__rating{order:-1}" +
            ".lc:not(.lc-inner) .lc-description{width:44vw;color:#f1f5ff;font-size:.99em;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;max-height:2.64em;line-height:1.32;margin:1.65vh 0 3vh}" +
            ".lc-hero__actions .lc-button{border:1px solid #e6f4ff77;border-radius:4em;min-width:8.6em;margin-top:0;height:2.85em;padding:0 1.3em;background:linear-gradient(145deg,#8facce44,#14203899);color:white;font-weight:550;box-sizing:border-box;font-size:1em}" +
            ".lc-hero__actions .lc-button.focus,.lc-hero__actions .lc-button:hover{background:var(--lc-focus-fill)!important;box-shadow:var(--lc-focus-light),0 0 0 .07em var(--lc-focus-edge)!important;color:white!important}" +
            ".lc-hero__pagination{right:auto;bottom:4.7vh;left:3.6vw;gap:.56vw}" +
            ".lc-hero__pagination span:not(.lc-dot){display:none}" +
            ".lc-hero__pagination .lc-dot{height:.64vw;width:.64vw;border-radius:1vw;transition:width .25s}" +
            ".lc-hero__pagination .lc-dot.active{width:3.05vw;box-shadow:0 0 .72vw #84caff;background:#d9f3ff}" +
            ".lc:not(.lc-inner) .lc-content{padding-left:2.8vw}" +
            ".lc:not(.lc-inner) .lc-row__title{font-size:1.92vw;line-height:1.15;margin-bottom:.3vw}" +
            ".lc:not(.lc-inner) .lc-strip{margin-left:-1vw;padding:.9vw 2.8vw 1.25vw 1vw}" +
            ".lc:not(.lc-inner) .lc-watch-strip{margin-right:1.8vw;padding-bottom:2.8vw}" +
            ".lc:not(.lc-inner) .lc-description:empty{display:none}" +
            ".lc:not(.lc-inner) .lc-hero__metadata{margin-bottom:2.1vh}" +
            ".lc .lc-card--continue{width:22.85vw;margin-right:1vw;position:relative}" +
            ".lc .lc-card--continue .lc-poster{height:min(12.85vw,24vh);border:1px solid #c1e1ff52;border-radius:1.05vw;background:linear-gradient(130deg,#283854,#111929)}" +
            ".lc .lc-card--continue .lc-poster img{mask-image:linear-gradient(black 22%,#0007 68%,#0001);-webkit-mask-image:linear-gradient(black 22%,#0007 68%,#0001)}" +
            ".lc .lc-card--continue .lc-card__title,.lc .lc-card--continue .lc-card__meta{position:absolute;left:1vw;right:1vw;text-overflow:ellipsis;white-space:nowrap;overflow:hidden;line-height:1.3;color:white;text-shadow:0 1px 5px #030813;pointer-events:none}" +
            ".lc .lc-card--continue .lc-card__title{font-size:1.46vw;bottom:3.12vw;font-weight:650}" +
            ".lc .lc-card--continue .lc-card__meta{font-size:.99vw;bottom:1.6vw}" +
            ".lc .lc-card--continue .lc-progress{bottom:.8vw;left:1vw;right:1vw;height:.3vw;background:#cbe1ff44}" +
            ".lc .lc-card--continue .lc-progress span{background:#a9edff}" +
            ".lc .lc-card--continue.focus .lc-poster{border-color:white;box-shadow:0 0 0 .13vw #b9edff,0 0 1vw #60b8ff}" +
            ".lc .lc-continue-play{top:37%}" +
            ".lc-inner .lc-watch-strip{margin-right:1.75vw;margin-left:-1vw;padding:.9vw 2.8vw 1.25vw 1vw}" +
            ".lc-inner .lc-card--continue{width:22.45vw}" +
            ".lc-inner .lc-content{padding-left:3.5vw}" +
            ".lc-inner .lc-grid{padding-right:3.5vw}" +
            ".lc-inner .lc-search-results .lc-grid{padding-right:0}" +
            ".lc-inner .lc-strip:not(.lc-watch-strip){margin-left:-1vw;padding-left:1vw}" +
            ".lc-inner .lc-row__title{font-size:1.92vw;line-height:1.15;margin-bottom:.3vw}" +
            "}" +
            "@media(max-width:800px),(orientation:portrait){" +
            ".lc:not(.lc-inner) .lc-hero__actions{font-size:min(1em,3.8vw);gap:.45em}" +
            ".lc:not(.lc-inner) .lc-hero__actions .lc-button{min-width:0;padding:.72em .85em;white-space:nowrap;border-radius:3em}" +
            ".lc:not(.lc-inner) .lc-hero__pagination{bottom:.8em;left:1.7em;right:auto}" +
            "}" +
            ".lc-trailer{position:absolute;left:0;top:50%;width:100%;height:56.25vw;transform:translateY(-50%);border:0;object-fit:cover;pointer-events:none;opacity:0;transition:opacity .55s}" +
            ".lc-trailer-ready{opacity:1}" +
            ".lc-motion-off .lc-trailer{transition:none}" +
            ".lc .lc-top-ten .lc-rank{font-size:7.6em;left:-.02em;bottom:.22em;letter-spacing:-.11em;color:#8195b9;text-shadow:none}" +
            "@supports (-webkit-text-stroke:1px white){.lc .lc-top-ten .lc-rank{color:#12203955;-webkit-text-stroke:.016em #c5dcffbb}}" +
            ".lc .lc-top-ten .lc-card--ranked{padding-left:4.25em;width:14.35em}" +
            ".lc .lc-top-ten .lc-card--ranked:nth-child(10){padding-left:7.4em;width:17.5em}" +
            ".lc .lc-mood-card{position:relative;overflow:hidden;isolation:isolate;text-shadow:0 1px 5px #050b18}" +
            ".lc .lc-mood-card img{position:absolute;left:0;top:0;width:100%;height:100%;object-fit:cover;opacity:.44;z-index:-1}" +
            ".lc .lc-mood-card:before{content:'';position:absolute;inset:0;background:linear-gradient(155deg,rgba(var(--lc-mood-color),.3),#08101cc9);z-index:0;pointer-events:none}" +
            ".lc .lc-mood-card span,.lc .lc-mood-card svg{position:relative;z-index:1}" +
            "/* Keep the Cinema Glass hero in view above a continuous home feed. */" +
            "@media(min-width:801px) and (orientation:landscape){" +
            ".lc:not(.lc-inner){display:flex;flex-direction:column;height:100vh;min-height:0;padding-bottom:0}" +
            ".lc:not(.lc-inner) .lc-hero{flex:none;transition:height .35s ease}" +
            ".lc:not(.lc-inner) .lc-content{flex:1 1 0;min-height:0;overflow:hidden;scroll-behavior:smooth;overflow-anchor:none}" +
            ".lc:not(.lc-inner) .lc-hero__content{transition:bottom .35s ease, font-size .35s ease}" +
            ".lc:not(.lc-inner) .lc-hero__logo{transition:max-height .35s ease}" +
            ".lc:not(.lc-inner) .lc-hero__actions{height:2.85em;transition:opacity .18s ease,height .35s ease}" +
            ".lc:not(.lc-inner) .lc-hero__pagination{transition:opacity .18s ease}" +
            ".lc:not(.lc-inner) .lc-description,.lc:not(.lc-inner) .lc-hero__metadata{transition:margin .35s ease}" +
            ".lc.lc-browsing .lc-hero{height:38vh}" +
            ".lc.lc-browsing .lc-hero__content{bottom:4vh;font-size:2.25vh}" +
            ".lc.lc-browsing .lc-hero__logo{max-height:8vh}" +
            ".lc.lc-browsing .lc-title{white-space:nowrap;text-overflow:ellipsis}" +
            ".lc.lc-browsing .lc-hero__metadata{margin:1.35vh 0 0}" +
            ".lc.lc-browsing .lc-description{margin:1.35vh 0 0}" +
            ".lc.lc-browsing .lc-hero__actions,.lc.lc-browsing .lc-hero__pagination{opacity:0;pointer-events:none}" +
            ".lc.lc-browsing .lc-hero__actions{height:0}" +
            "body.lc-motion-off .lc:not(.lc-inner) .lc-content{scroll-behavior:auto}" +
            "body.lc-motion-off .lc:not(.lc-inner) .lc-hero,body.lc-motion-off .lc:not(.lc-inner) .lc-hero *{transition:none!important}" +
            "}" +
            "@media(prefers-reduced-motion:reduce){" +
            ".lc:not(.lc-inner) .lc-content{scroll-behavior:auto}" +
            ".lc:not(.lc-inner) .lc-hero,.lc:not(.lc-inner) .lc-hero *{transition:none!important}" +
            "}" +
            "/* Surfaces shared by Cinema overlays, including native Lampa feedback. */" +
            "body.lc-theme-active .noty{background:none;color:#fff;bottom:2.5vh;pointer-events:none}" +
            "body.lc-theme-active .noty__body{width:fit-content;max-width:85vw;box-sizing:border-box;margin:0 auto;padding:.85em 1.45em;border-radius:1.35em;border:1px solid rgba(202,227,255,.36);background:var(--lc-panel-fill);box-shadow:0 .4em 1.6em #02071488;overflow-wrap:anywhere}" +
            "body.lc-theme-active .noty__text{font-size:1.05em;line-height:1.4}" +
            "body.lc-theme-active.lc-motion-off .noty{transition:none}" +
            "body.lc-theme-active .noty:not(.noty--visible){transform:translateY(calc(100% + 3vh))}" +
            "body.lc-theme-active .selectbox:not(.selectbox--fullsize) .selectbox__content,.lc-voice .lc-voice__card,.lc-editor-layer .lc-editor-panel,.lc-dash .lc-dash-sheet,.lc-home-wait .lc-home-wait__panel{background:var(--lc-panel-fill);border-color:rgba(208,230,255,.3)}" +
            "body.lc-theme-active .empty__footer .simple-button,.lc .lc-more{color:white;background:linear-gradient(135deg,#455d8266,#132038cc);border:1px solid #d5e8ff55;border-radius:1.15em}" +
            ".lc-dash .selector.focus,.lc-guide-people .selector.focus,.lc-works.focus,.lc-episode.focus,body.lc-theme-active .empty__footer .simple-button.focus,.lc .lc-card.focus .lc-more,.lc-voice .lc-voice__actions .selector.focus,body.lc-detail-active .lc-detail-back.focus,body.lc-detail-active .full-start-new__buttons .full-start__button.focus,.lc-search-head .lc-search-mic.focus,.lc-search-keyboard .lc-search-key.focus,.lc-search-keyboard .lc-search-key:not(.lc-search-key--action).focus{background:var(--lc-focus-fill);color:white;border-color:var(--lc-focus-edge);box-shadow:var(--lc-focus-light)}" +
            ".lc-dash-side>small,.lc-dash-tip,.lc-dash-value,.lc .lc-card__meta,.lc .lc-rec-reason,.lc .lc-search-history__title,.lc-editor-layer .lc-editor-hint{color:#c0cfe4}" +
            ".lc .lc-tool,.lc .lc-retry{border-radius:999px}" +
            "@media (prefers-reduced-motion:reduce){body.lc-theme-active .noty{transition:none}}" +
            ".lc .lc-search-head .lc-search-mic:active,.lc .lc-search-head .lc-search-mic.lc-key-pressed,.lc .lc-search-keyboard .lc-search-key:active,.lc .lc-search-keyboard .lc-search-key.lc-key-pressed{box-shadow:inset 0 0 .75em #d9f2ffaa,0 0 1em #a7deffcf}" +
            ".lc-home-wait{position:fixed;top:0;right:0;bottom:0;left:0;z-index:1000;display:flex;align-items:center;justify-content:center;color:white;pointer-events:none}" +
            ".lc-home-wait__panel{display:flex;align-items:center;padding:1em 1.5em;border:1px solid transparent;border-radius:1.35em;font-size:1.15em;line-height:1.4;max-width:90vw;box-sizing:border-box}" +
            ".lc-home-wait__panel:before{content:\"\";flex:none;width:1.3em;height:1.3em;margin-right:.85em;border:.12em solid rgba(195,225,255,.2);border-top-color:var(--lc-focus-edge);border-radius:50%;animation:lc-home-spin 1s linear infinite}" +
            "@keyframes lc-home-spin{to{transform:rotate(360deg)}}" +
            "body.lc-motion-off .lc-home-wait__panel:before{display:none}" +
            "@media(prefers-reduced-motion:reduce){.lc-home-wait__panel:before{display:none}}" +
            ".lc-editor-layer.lc-dash{color:white;padding:3vh 4vw}" +
            ".lc-dash-sheet{display:flex;width:88vw;max-width:76em;height:80vh;max-height:42em;overflow:hidden;border:1px solid transparent;border-radius:1.7em}" +
            "body.lc-glass-low .lc-dash,body.lc-glass-low .lc-home-wait{--lc-panel-fill:rgba(22,24,31,.96)}" +
            "body.lc-glass-high .lc-dash,body.lc-glass-high .lc-home-wait{--lc-panel-fill:rgba(22,24,31,.66)}" +
            "body.lc-reduce-blur .lc-dash,body.lc-reduce-blur .lc-home-wait{--lc-panel-fill:rgba(24,26,33,.98)}" +
            ".lc-dash-side,.lc-dash-main{display:flex;flex-direction:column;min-width:0;box-sizing:border-box;padding:2em}" +
            ".lc-dash-side{width:32%;background:rgba(195,222,255,.055);border-right:1px solid rgba(210,230,255,.14)}" +
            ".lc-dash-main{width:68%;padding:2em 2.4em}" +
            ".lc-dash-side>strong,.lc-dash-heading{font-size:1.55em;letter-spacing:-.03em;line-height:1.25;font-weight:650;margin-bottom:1em}" +
            ".lc-dash-side>small,.lc-dash-tip{font-size:.92em;line-height:1.45;padding-top:1em}" +
            ".lc-dash-tip{min-height:3em;border-top:1px solid rgba(207,227,255,.15)}" +
            ".lc-dash-menu,.lc-dash-list{position:relative;overflow:auto;min-height:0;flex:1;padding:.24em;scrollbar-width:thin}" +
            ".lc-dash-tab,.lc-dash-option{padding:.75em 1em;line-height:1.25;border-radius:.9em;margin-bottom:.45em;border:1px solid transparent;font-size:1.08em;cursor:pointer}" +
            ".lc-dash-tab.is-current{background:rgba(147,196,255,.18);color:#d5ecff}" +
            ".lc-dash-option{display:flex;justify-content:space-between;align-items:center;background:rgba(190,216,255,.08);border-color:rgba(195,221,255,.13)}" +
            ".lc-dash-value{font-size:.94em;margin-left:.75em;font-weight:var(--lc-weight-card);white-space:nowrap}" +
            ".lc-dash-option.is-on .lc-dash-value{color:var(--lc-focus-edge)}" +
            ".lc-dash .selector.focus .lc-dash-value{color:inherit}" +
            "@media(max-height:650px){.lc-dash .lc-dash-sheet{height:92vh;font-size:.86em}.lc-dash-side,.lc-dash-main{padding:1.15em}.lc-dash-tab,.lc-dash-option{padding:.65em .8em}}" +
            "@media(max-width:720px){.lc-dash .lc-dash-sheet{width:96vw;font-size:.8em}.lc-dash-side,.lc-dash-main{padding:.8em}.lc-dash-side{width:37%}.lc-dash-main{width:63%}.lc-dash-tab,.lc-dash-option{padding:.8em .5em;flex-wrap:wrap;overflow-wrap:anywhere}.lc-dash-value{margin-left:0}}" +
            ".lc.lc-light:not(.lc-inner) .lc-hero__shade:after{content:\"\";position:absolute;left:2%;bottom:8%;width:48%;height:39%;background:var(--lc-light-image) center right/cover no-repeat;opacity:.22;filter:blur(4em) saturate(1.7);-webkit-filter:blur(4em) saturate(1.7);pointer-events:none}" +
            ".lc-guide{position:relative;overflow:hidden;background:#142134 center 28%/cover;border-radius:1.55em;border:1px solid rgba(208,227,255,.25);margin:.5em 3.5vw 1.25em 0;isolation:isolate}" +
            ".lc-guide:before{content:\"\";position:absolute;inset:0;top:0;bottom:0;left:0;right:0;background:linear-gradient(90deg,rgba(6,13,26,.98),rgba(8,15,29,.83) 38%,rgba(9,14,25,.03) 91%),linear-gradient(0deg,#09101dc4,transparent 58%)}" +
            ".lc-guide-info{position:relative;width:61%;padding:2.1em 2.4em;min-height:17em;display:flex;flex-direction:column;justify-content:center;box-sizing:border-box}" +
            ".lc-guide-meta,.lc-guide-foot{color:#c6dcf8;font-size:.95em;line-height:1.5}" +
            ".lc-guide-title{font-size:2.65em;font-weight:750;line-height:1.09;letter-spacing:-.03em;margin:.28em 0;color:#fff;overflow-wrap:anywhere}" +
            ".lc-guide-story,.lc-episode p{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:4;line-height:1.45;overflow:hidden;color:#e1e9f4}" +
            ".lc-guide-foot{display:flex;align-items:center;margin-top:1em}" +
            ".lc-guide-foot .lc-rating{position:static;display:inline-flex;flex-shrink:0;margin-right:1em}" +
            ".lc-guide-people,.lc-episodes{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:1em;margin:1.65em 3.5vw 2em 0}" +
            ".lc-guide-people>div,.lc-episode{background:linear-gradient(145deg,rgba(162,186,219,.16),rgba(88,108,140,.09));border:1px solid #d5e6ff30;border-radius:1em;overflow:hidden}" +
            ".lc-guide-people img{width:100%;height:10em;object-fit:cover;object-position:center 25%}" +
            ".lc-guide-people strong,.lc-guide-people small,.lc-episode strong{display:block;margin:.7em .8em;line-height:1.25}" +
            ".lc-guide-people small,.lc-episode p{color:#c4d2e7}" +
            ".lc-guide-people .selector.focus small,.lc-episode.focus p{color:inherit}" +
            ".lc-episode-art{position:relative;padding-top:50%;background:linear-gradient(145deg,#29466b,#0d1828)}" +
            ".lc-episode-art img{position:absolute;top:0;left:0;width:100%;height:100%;object-fit:cover}" +
            ".lc-episode-art span{position:absolute;bottom:.9em;left:.85em;background:#07101de8;border-radius:.65em;padding:.35em .65em;font-size:.88em;color:white}" +
            ".lc-episode-art i{position:absolute;height:.24em;bottom:0;left:0;background:#89d7ff}" +
            ".lc-episode p{margin:0 1em 1em;font-size:.86em;-webkit-line-clamp:3}" +
            "@media(max-width:800px){.lc-guide-info{width:92%;padding:1.3em}.lc-guide-title{font-size:2em}.lc-guide-people{grid-template-columns:repeat(3,minmax(0,1fr))}}" +
            ".lc-guide-story.is-expanded{display:block;-webkit-line-clamp:unset}" +
            ".lc-works{display:inline-flex;margin:.5em 0 1.5em}" +
            ".lc.lc-tv-scroll.lc-lite-scroll .lc-card .lc-kind,.lc.lc-tv-scroll.lc-lite-scroll .lc-card .lc-rating,.lc.lc-tv-scroll.lc-lite-scroll .lc-card .lc-taste-badge{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}" +
            ".lc.lc-tv-scroll.lc-lite-scroll .lc-card.focus .lc-poster:after{animation:none!important;opacity:0!important}" +
            ".lc.lc-tv-scroll.lc-lite-scroll .lc-mood-card,.lc.lc-tv-scroll.lc-lite-scroll .lc-strip .lc-card,.lc.lc-tv-scroll.lc-lite-scroll .lc-grid .lc-card{transition:none!important}" +
            "/* TV transitions use final geometry and animate only the composite layers. */" +
            ".lc.lc-composite:not(.lc-inner) .lc-hero,.lc.lc-composite .lc-hero__content,.lc.lc-composite .lc-hero__logo,.lc.lc-composite .lc-description,.lc.lc-composite .lc-hero__metadata{transition:none!important}" +
            ".lc.lc-composite .lc-hero__actions{transition:opacity .18s ease!important}" +
            ".lc.lc-composite .lc-hero__frames{transform-origin:top center}" +
            ".lc.lc-composite .lc-hero__content{transform-origin:top left}" +
            ".lc.lc-composite .lc-hero__frames{overflow:hidden}" +
            "/* TV remotes change rows discretely. Avoid restarting a full-panel scroll on every key. */" +
            ".lc.lc-tv-scroll:not(.lc-inner) .lc-content{scroll-behavior:auto!important}" +
            ".lc.lc-rushing .lc-card.focus .lc-poster:after{animation:none!important;opacity:0}" +
            ".lc.lc-frozen *{animation-play-state:paused!important}" +
            ".lc-meter{position:fixed;z-index:1101;left:2vw;bottom:2vh;max-width:96vw;padding:.55em .9em;background:#081324ed;color:#eff8ff;border-radius:.85em;border:1px solid #aacfff62;pointer-events:none;font:500 max(13px,1vw)/1.4 \"Cinema Inter\",sans-serif;font-variant-numeric:tabular-nums}" +
            ".lc.lc-tv-scroll .lc-poster img{object-fit:cover}" +
            ".lc.lc-tv-scroll .lc-strip{box-sizing:border-box}" +
            ".lc.lc-tv-scroll:not(.lc-inner) .lc-card:not(.focus) .lc-kind,.lc.lc-tv-scroll:not(.lc-inner) .lc-card:not(.focus) .lc-rating,.lc.lc-tv-scroll:not(.lc-inner) .lc-card:not(.focus) .lc-taste-badge{-webkit-backdrop-filter:none;backdrop-filter:none}" +
            ".lc.lc-tv-scroll .lc-card:not(.focus) .lc-poster:after{will-change:auto}" +
            ".lc.lc-composite .lc-hero{overflow:visible}" +
            ".lc.lc-tv-scroll .lc-nav.lc-sampled{overflow:hidden;background:#10192b;backdrop-filter:none;-webkit-backdrop-filter:none}" +
            ".lc-nav-sample{position:absolute;pointer-events:none;z-index:-2;left:-30px;top:-30px;width:calc(100% + 60px);height:calc(100% + 60px);filter:blur(14px)}" +
            ".lc-nav.lc-sampled:after{content:\"\";position:absolute;pointer-events:none;z-index:-1;inset:0;background:linear-gradient(160deg,rgba(124,135,156,.38),rgba(37,40,52,.59) 52%,rgba(19,22,29,.74))}" +
            ".lc-glass-low .lc-nav.lc-sampled:after{background:rgba(22,24,31,.96)}" +
            ".lc-glass-high .lc-nav.lc-sampled:after{background:rgba(22,24,31,.66)}" +
            ".lc-reduce-blur .lc-nav-sample,.lc-reduce-blur .lc-nav.lc-sampled:after,.lc-light-sample,.lc.lc-soft-light .lc-hero__shade:after{display:none}" +
            ".lc.lc-light .lc-light-sample{display:block;position:absolute;left:2%;bottom:8%;width:48%;height:39%;opacity:.22;filter:blur(4em) saturate(1.7);pointer-events:none}" +
            ".lc-playing .player-panel:not(.panel--visible) .button{backdrop-filter:none;-webkit-backdrop-filter:none}" +
            "@supports ((backdrop-filter:blur(1px)) and (mask-image:radial-gradient(black,transparent)) and selector(:has(*))){" +
            "body:not(.lc-reduce-blur) .lc-playing .player-panel.panel--visible:not(.panel--norewind) .player-panel__center:has(>.lc-skip:first-child + .player-panel__playpause:not(.hide) + .lc-skip:last-child):before{content:\"\";position:absolute;inset:0;pointer-events:none;z-index:-1;backdrop-filter:blur(16px);mask-image:radial-gradient(circle 1.5em at 1.86em 50%,black 97%,transparent),radial-gradient(circle 2.55em at 50% 50%,black 97%,transparent),radial-gradient(circle 1.5em at calc(100% - 1.86em) 50%,black 97%,transparent)}" +
            ".lc-playing .player-panel.panel--visible:not(.panel--norewind) .player-panel__center:has(>.lc-skip:first-child + .player-panel__playpause:not(.hide) + .lc-skip:last-child)>.button{backdrop-filter:none;-webkit-backdrop-filter:none}" +
            "}" +
            "/* Alternate identical animations to restart an entry without forcing layout. */" +
            "@-webkit-keyframes lc-hero-alt-right{from{opacity:0;-webkit-transform:translateX(12%)}to{opacity:1;-webkit-transform:translateX(0)}}" +
            "@keyframes lc-hero-alt-right{from{opacity:0;transform:translateX(12%)}to{opacity:1;transform:translateX(0)}}" +
            "@-webkit-keyframes lc-hero-alt-left{from{opacity:0;-webkit-transform:translateX(-12%)}to{opacity:1;-webkit-transform:translateX(0)}}" +
            "@keyframes lc-hero-alt-left{from{opacity:0;transform:translateX(-12%)}to{opacity:1;transform:translateX(0)}}" +
            ".lc-hero__content.lc-enter-alt.lc-enter-right{-webkit-animation-name:lc-hero-alt-right;animation-name:lc-hero-alt-right}" +
            ".lc-hero__content.lc-enter-alt.lc-enter-left{-webkit-animation-name:lc-hero-alt-left;animation-name:lc-hero-alt-left}" +
            "/* The poster already has a fixed aspect ratio. Keep navigation targets in layout. */" +
            "@supports (content-visibility:auto){" +
            ".lc.lc-tv-scroll.lc-inner .lc-grid .lc-card:not(.focus) .lc-poster{content-visibility:auto}" +
            "}";
        $('head').append('<style id="lampa-cinema-styles">' + css + '</style>');
    }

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
    function Cinema(object) {
        object = object || {};
        var self = this;
        var scroll = new Lampa.Scroll({ mask: false, over: true, nopadding: true, step: 300 });
        var tabsMarkup = '';
        ordered(TABS, 'tabs', tabId).forEach(function (tab) { if (visibleIn('tabs', tab.id)) tabsMarkup += '<div class="lc-nav__item selector" data-page="' + tab.id + '">' + safe(tab.title) + '</div>'; });
        tabsMarkup += '<div class="lc-nav__item selector" data-page="settings" aria-label="Настройки">☰</div>';
        var html = $('<div class="lc"><div class="lc-nav"><span class="lc-nav__indicator" aria-hidden="true"></span>' + tabsMarkup + '</div><div class="lc-hero"><div class="lc-hero__frames"><div class="lc-hero__image"></div><div class="lc-hero__next"></div></div><div class="lc-hero__shade"></div><div class="lc-hero__content"><div class="lc-eyebrow">РЕКОМЕНДУЕМ</div><img class="lc-hero__logo lc-hidden" alt=""><div class="lc-title">Кино начинается здесь</div><div class="lc-hero__metadata"><div class="lc-meta"></div><div class="lc-hero__rating"></div></div><div class="lc-description">Загружаем фильмы и сериалы</div><div class="lc-hero__actions"><div class="lc-button lc-hero-play selector"><svg viewBox="0 0 24 24"><path fill="currentColor" d="M5 3v18l16-9z"/></svg>Смотреть</div><div class="lc-button lc-hero-details selector">Подробнее</div><div class="lc-button lc-hero-save selector" aria-label="Добавить в «Буду смотреть»" role="button" aria-pressed="false">＋</div></div></div><div class="lc-hero__pagination"></div></div><div class="lc-content"></div></div>');
        var page = object.cinema_page || 'home';
        if (object.cinema_transition === 'next') html.addClass('lc-page-next');
        else if (object.cinema_transition === 'prev') html.addClass('lc-page-prev');
        var content = html.find('.lc-content');
        var button = html.find('.lc-hero-play'), heroIndex = 0, heroKeys = [button, html.find('.lc-hero-details'), html.find('.lc-hero-save')], logoPending = {}, backdropRun = 0, backdropTimer = null, pendingSlide = null, finishSlide = null, currentBackdrop = '';
        var current = null;
        var currentType = 'movie';
        var last = false;
        var visualFocus = null;
        var destroyed = false;
        var runId = 0;
        var rowCount = 0;
        var failedRows = 0;
        var loading = false;
        var navigationRows = [];
        var homeNavigationDirty = false;
        var rowIndex = -1;
        var columnIndex = 0;
        var navIndex = 0;
        var navItems = [];
        var featured = [];
        var homeSeen = {};
        var homeLoadedAt = 0, homePauseSnapshot = null;
        var featuredIndex = 0, personalizedFeatured = false, started = false, paused = false, tasteRevision = Lampa.Storage ? Lampa.Storage.get('lc_taste_revision', 0) : 0;
        var browseType = object.cinema_type || (page === 'tv' ? 'tv' : 'movie');
        var browsePage = 1;
        var browseMoreFocus = null;
        var browseTotal = 1;
        var query = object.cinema_query || '';
        var filter = { year: '', country: '', genre: [], rating: '', sort: '' };
        var filterFocus = '', filterCloseTimer = null;
        var keywordIds = '';
        var layoutDirty = false;
        var mixedTotals = { movie: 500, tv: 500 };
        var searchRun = 0, searchTimer = null, recognition = null, cancelVoice = null, recommendRun = 0;
        var searchResultsStart = 0, searchHistoryRow = -1, searchHistoryClearRow = -1, editorClose = null, featuredTimer = null, keyboardHandler = null;
        var visibleFocusPending = false;
        function ownsActive() { var active = Lampa.Activity.active && Lampa.Activity.active(); return !!active && active.activity === self.activity; }
        function homeSnapshot() {
            try {
                var favorite = Lampa.Favorite, storage = Lampa.Storage, timeline = Lampa.Timeline;
                function saved(key, fallback) { return storage && storage.get ? storage.get(key, fallback) : fallback; }
                // Deep history can include large, unrelated API payloads. Keep ordered
                // identities and display/progress fields instead of copying those payloads.
                function compact(cards) {
                    if (!Array.isArray(cards)) return cards;
                    return cards.map(function (c,i) {
                        if (!c || i < 12) return c;
                        return [c.id,c.source,c.media_type,c.type,c.title,c.name,c.original_title,c.original_name,
                            c.poster_path,c.poster,c.img,c.backdrop_path,c.release_date,c.first_air_date,c.vote_average,
                            c.vote_count,c.genre_ids,c.last_episode_to_air,c.season,c.episode,c.updated];
                    });
                }
                function list(type) { return compact(favorite && favorite.get ? favorite.get({ type: type }) : []); }
                function continues(type) { return compact(favorite && favorite.continues ? favorite.continues(type) : []); }
                var key = watchKey(), entries = timeline && timeline.filename ? saved(timeline.filename(), {}) : {};
                var positions = Object.keys(entries || {}).map(function (id) {
                    var e = entries[id];
                    return e && [id,e.card,e.season,e.episode,e.updated,e.percent,e.time,e.duration];
                });
                return { catalog: JSON.stringify({
                    profile: key, layout: saved('lc_layout', {}), feedback: saved('lc_recommend_feedback', {}),
                    personalized: saved('lc_recommend_personal', true), history: list('history'),
                    likes: list('like'), bookmarks: list('book'), later: list('wath') }), progress: JSON.stringify({
                    movie: continues('movie'), tv: continues('tv'), anime: continues('anime'),
                    timeline: positions,
                    watch: saved(key, {}), online: saved('online_watched_last', {}), completed: saved(creditsStorageKey(), {})
                }) };
            } catch (ignore) { return null; }
        }
        html.find('.lc-hero__logo').on('error', function () { html.find('.lc-hero__logo').addClass('lc-hidden'); html.find('.lc-title').removeClass('lc-hidden'); });

        html.find('.lc-nav__item').each(function (index) {
            var item = $(this);
            item.removeClass('is-current');
            if (item.attr('data-page') === (page === 'browse' ? 'categories' : page === 'personal_list' ? 'favorite' : page === 'recommendations' ? 'settings' : page)) { item.addClass('is-current'); navIndex = index; }
        });
        if (page !== 'home') { html.addClass('lc-inner'); html.find('.lc-hero').addClass('lc-hidden'); }

        // Keep TV navigation nodes stable. Only poster requests follow the viewport.
        var windowFrame = 0, queuedPosters = false, posterJobs = [], activePosters = [];
        var metrics = {last:0, input:0, wait:0, frame:0, hits:0};
        var recentArt = [], activeBackdrop, heroMotion = [], movingTimer;
        function requestFrame(fn) { return window.requestAnimationFrame(fn); }
        function cancelFrame(id) { if (id && window.cancelAnimationFrame) window.cancelAnimationFrame(id); }
        function nowMs() { return window.performance && window.performance.now ? window.performance.now() : Date.now(); }
        function fullMotion() {
            return setting('lc_glass_motion') && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        }
        var timingLog = [], peakWork = null;
        function measureStart() { return metrics.node ? nowMs() : null; }
        function measureEnd(name,start) {
            if (start === null || !metrics.node) return;
            var duration = Math.round(nowMs()-start);
            if (!peakWork || peakWork.ms < duration) peakWork = {name:name,ms:duration};
            if (duration >= 34) {
                timingLog.push(name + ' · ' + duration + ' мс');
                if (timingLog.length > 12) timingLog.shift();
            }
        }
        function stopMeter() {
            peakWork = null;
            cancelFrame(metrics.frame);
            metrics.frame = metrics.last = metrics.input = 0;
            if (metrics.node) { metrics.node.remove(); metrics.node = null; }
        }
        function startMeter() {
            if (metrics.node || !window.requestAnimationFrame || !Lampa.Storage || !Lampa.Storage.get('lc_meter',false) || paused || destroyed) return;
            metrics.node = $('<div class="lc-meter">Cinema · …</div>');
            $('body').append(metrics.node);
            var count = 0, elapsed = 0, slow = 0, longest = 0, nodes, nextCount = 0;
            function sample() {
                if (!metrics.node || destroyed || paused) return;
                var now = nowMs(), dt = now - metrics.last;
                if (metrics.input) {metrics.wait = Math.round(now - metrics.input); metrics.input = 0;}
                if (metrics.last && dt > 0 && !document.hidden) {
                    count++; elapsed += dt; longest = Math.max(longest,dt);
                    if (dt > 34) slow++;
                    if (elapsed >= 1000) {
                        var root = html[0], heap = window.performance && window.performance.memory;
                        if (now >= nextCount) {
                            nodes = root && root.getElementsByTagName ? root.getElementsByTagName('*').length : '—';
                            nextCount = now + 5000;
                        }
                        metrics.node.text(Math.round(1000*count/elapsed) + ' FPS · ' + (elapsed/count).toFixed(1) +
                            ' мс · Макс: ' + Math.round(longest) + ' мс · >34 мс: ' + slow + ' · Ввод → кадр: ' + (metrics.wait || '—') + ' мс' +
                            (peakWork ? ' · ' + peakWork.name + ': ' + peakWork.ms + ' мс' : '') + ' · DOM: ' + nodes + ' · Постеры: ' + activePosters.length + '/' + posterJobs.length +
                            ' · Кеш: ' + cacheHits + ' + ' + metrics.hits + (heap && heap.usedJSHeapSize ? ' · JS: ' + Math.round(heap.usedJSHeapSize/1048576) + ' МБ' : ''));
                        peakWork = null;
                        count = elapsed = slow = longest = 0;
                    }
                }
                metrics.last = document.hidden ? 0 : now;
                metrics.frame = requestFrame(sample);
            }
            metrics.frame = requestFrame(sample);
        }
        function inputStarted() {
            if (metrics.node && !metrics.input) metrics.input = nowMs();
        }
        function cancelArt() {
            if (!activeBackdrop) return;
            activeBackdrop.onload = activeBackdrop.onerror = null;
            if (activeBackdrop.removeAttribute) activeBackdrop.removeAttribute('src');
            activeBackdrop = null;
        }
        function clearPosters() {
            posterJobs = [];
            activePosters.slice().forEach(function (job) {
                job.close(true);
                if (job.node.removeAttribute) job.node.removeAttribute('src');
            });
        }
        function startPoster(job) {
            var node = job.node, done = false;
            activePosters.push(job);
            job.close = function (cancel) {
                if (done) return;
                done = true;
                clearTimeout(job.timer);
                node.onload = node.onerror = null;
                activePosters.splice(activePosters.indexOf(job),1);
                if (!cancel) pumpPosters();
            };
            var closeJob = job.close;
            node.onload = node.onerror = function () {closeJob(false);};
            job.timer = setTimeout(function () {
                if (done) return;
                job.close(true);
                if (node.removeAttribute) node.removeAttribute('src');
                // One retry behind fresh requests, never an infinite loop on a dead host.
                if (!job.retried) {
                    job.retried = true;
                    posterJobs.push(job);
                }
                pumpPosters();
            },15000);
            node.loading = 'eager';
            node.decoding = 'async';
            node.src = job.url;
        }
        // A held D-pad key changes the target, not the queue. Choose only when a slot opens.
        function nextPoster() {
            var row = navigationRows[rowIndex], best = 0, score = Infinity;
            if (row) {
                for (var i = 0; i < posterJobs.length; i++) {
                    var job = posterJobs[i];
                    if (job.row !== row) continue;
                    var delta = job.index - columnIndex;
                    var rank = Math.abs(delta) + (delta * row.posterDirection < 0 ? 5 : 0) + (job.retried ? 12 : 0);
                    if (rank < score) { score = rank; best = i; }
                    if (!score) break;
                }
            }
            return posterJobs.splice(best,1)[0];
        }
        function pumpPosters() {
            if (destroyed || paused || editorClose) return;
            while (activePosters.length < 4 && posterJobs.length) startPoster(nextPoster());
        }
        function syncWindow() {
            windowFrame = 0;
            if (!queuedPosters || destroyed || paused || editorClose) return;
            var center = Math.max(0,rowIndex);
            var low = Math.max(0,center-1), high = Math.max(3,center+2);
            if (!wideHome()) {low = 0; high = navigationRows.length-1;}
            for (var i=low; i<=high && i<navigationRows.length; i++) loadPosters(navigationRows[i]);
            pumpPosters();
        }
        function queueWindow() {
            if (queuedPosters && !windowFrame && !paused && !destroyed) windowFrame = requestFrame(syncWindow);
        }
        function invalidateGeometry() {
            prepareGlass(currentBackdrop);
            navigationRows.forEach(function (row) { row.geometry = null; });
            queueWindow();
        }
        function cancelMotion() {
            heroMotion.forEach(function (a) {a.cancel();});
            heroMotion = [];
        }
        function setBrowsing(browse) {
            if (html.hasClass('lc-browsing') === browse) return;
            var panel = content[0], hero = part('.lc-hero')[0], text = part('.lc-hero__content')[0];
            var flip = wideHome() && tvScreen && hero && hero.animate && text && text.animate && panel && panel.animate &&
                started && !paused && !html.hasClass('lc-lite-scroll') && fullMotion();
            cancelMotion();
            if (!flip) {
                html.toggleClass('lc-browsing',browse);
                prepareGlass(currentBackdrop);
                return;
            }
            html.addClass('lc-composite');
            var before = text.getBoundingClientRect(), y = panel.getBoundingClientRect().top, height = hero.offsetHeight;
            html.toggleClass('lc-browsing',browse);
            prepareGlass(currentBackdrop);
            var after = text.getBoundingClientRect(), delta = y - panel.getBoundingClientRect().top, nextHeight = hero.offsetHeight;
            if (!delta || !nextHeight || !height) return;
            function play(node,from) {
                heroMotion.push(node.animate([{transform:from},{transform:'none'}],{duration:350,easing:'ease'}));
            }
            // Only the background scales. The text is a sibling, so glyphs stay undistorted.
            try {
                play(panel,'translateY('+delta+'px)');
                var frames = part('.lc-hero__frames')[0];
                if (frames && frames.animate) play(frames,'scaleY('+(height/nextHeight)+')');
                play(text,'translateY('+(before.top-after.top)+'px) scale('+(browse ? 1.13 : .885)+')');
            } catch (ignore) {cancelMotion();}
        }
        function stopPerformance() {
            stopMeter();
            cancelMotion();
            discardGlass();
            cancelFrame(windowFrame); windowFrame = 0;
            clearTimeout(movingTimer);
            html.removeClass('lc-rushing');
            recentArt = [];
            cancelArt();
        }
        // Sample once at low resolution, without reading pixels from cross-origin images.
        var glassFrame = 0, navCanvas, lightCanvas, glassStamp;
        function discardGlass() {
            cancelFrame(glassFrame); glassFrame = 0;
            if (navCanvas) navCanvas.remove();
            if (lightCanvas) lightCanvas.remove();
            glassStamp = navCanvas = lightCanvas = null;
            navBar.removeClass('lc-sampled');
            html.removeClass('lc-soft-light');
        }
        function prepareGlass(url) {
            if (!tvScreen || !window.requestAnimationFrame || !document.createElement) return;
            cancelFrame(glassFrame);
            glassFrame = requestFrame(function () {
                glassFrame = 0;
                if (destroyed || paused || !wideHome() || url !== currentBackdrop || editorClose) return;
                var img, nav = navBar[0], hero = part('.lc-hero')[0];
                recentArt.some(function (entry) {if (entry.src === url) img = entry; return !!img;});
                if (!img || !img.naturalWidth || !img.naturalHeight || !setting('lc_glass_blur') || !hero || !nav ||
                    !hero.offsetHeight || !nav.offsetWidth || !nav.offsetHeight) {discardGlass(); return;}
                try {
                    var w = hero.offsetWidth, h = hero.offsetHeight, nw = nav.offsetWidth, nh = nav.offsetHeight;
                    var top = nav.offsetTop;
                    var stamp = [w,h,nw,nh,top,html.hasClass('lc-light'),url].join('|');
                    if (stamp === glassStamp && navCanvas) return;
                    var start = measureStart();
                    var scale = Math.max(w/img.naturalWidth,h/img.naturalHeight);
                    var dw = img.naturalWidth*scale, dh = img.naturalHeight*scale;
                    var canvas = navCanvas || document.createElement('canvas');
                    canvas.width = Math.ceil(nw/10)+6; canvas.height = Math.ceil(nh/10)+6;
                    var ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#09111e';
                    ctx.fillRect(0,0,canvas.width,canvas.height);
                    ctx.drawImage(img,3+(nw-dw)/20,3+((h-dh)*.25-top)/10,dw/10,dh/10);
                    var shade = ctx.createLinearGradient(0,0,canvas.width,0);
                    shade.addColorStop(0,'rgba(3,9,18,.83)');
                    shade.addColorStop(.7,'rgba(6,15,32,.43)');
                    shade.addColorStop(1,'rgba(6,15,32,.32)');
                    ctx.fillStyle = shade; ctx.fillRect(0,0,canvas.width,canvas.height);
                    if (!navCanvas) {
                        navCanvas = canvas;
                        canvas.className = 'lc-nav-sample';
                        canvas.setAttribute('aria-hidden','true');
                        nav.insertBefore(canvas,nav.firstChild);
                        navBar.addClass('lc-sampled');
                    }
                    if (html.hasClass('lc-light')) {
                        if (!lightCanvas) {
                            lightCanvas = document.createElement('canvas');
                            lightCanvas.width = 32; lightCanvas.height = 16;
                            lightCanvas.className = 'lc-light-sample';
                            lightCanvas.setAttribute('aria-hidden','true');
                            part('.lc-hero__shade')[0].appendChild(lightCanvas);
                        }
                        lightCanvas.getContext('2d').drawImage(img,0,0,32,16);
                        html.addClass('lc-soft-light');
                    }
                    glassStamp = stamp;
                    measureEnd('Стекло',start);
                } catch (ignore) {discardGlass();}
            });
        }
        var warmTimer, warmImage, previewCardTimer, alignedStrip, lastCardAt;
        var tvScreen = tvDetailLayout();
        var navBar = html.find('.lc-nav'), navIndicator = html.find('.lc-nav__indicator');
        if (tvScreen) html.addClass('lc-tv-scroll').toggleClass('lc-lite-scroll', !setting('lc_tv_motion'));
        if (tvScreen && page === 'home' && window.addEventListener) window.addEventListener('resize',invalidateGeometry);

        function cancelCardPreview() {
            clearTimeout(previewCardTimer);
            previewCardTimer = null;
        }
        function movingQuickly() {
            var now = Date.now();
            var repeating = lastCardAt !== undefined && now - lastCardAt <= 220;
            lastCardAt = now;
            if (tvScreen && repeating && window.requestAnimationFrame) {
                html.addClass('lc-rushing');
                clearTimeout(movingTimer);
                movingTimer = setTimeout(function () {html.removeClass('lc-rushing');},190);
            }
            return repeating;
        }
        function queueCardPreview(element, card, type, repeating) {
            // Moving focus is synchronous. Artwork and metadata belong only to the settled card.
            clearTimeout(warmTimer);
            backdropRun++;
            pendingSlide = null;
            var run = runId;
            previewCardTimer = setTimeout(function () {
                previewCardTimer = null;
                if (destroyed || paused || run !== runId || last !== element || rowIndex < 0 || !ownsActive()) return;
                setHero(card, type);
            }, tvScreen ? (repeating ? 160 : 70) : 140);
        }
        function artworkKey(path) {
            return setting('lc_cache') ? catalogueContext() + ':' + path : '';
        }
        function warmNext() {
            clearTimeout(warmTimer);
            if (!window.Image || !setting('lc_warm') || featured.length < 2 || rowIndex !== -1 ||
                !cinemaNumber('lc_rotation', 8, [0,8,12,20])) return;
            warmTimer = setTimeout(function () {
                if (destroyed || paused || editorClose || document.hidden || !setting('lc_warm') || !ownsActive() || rowIndex !== -1 || featured.length < 2) return;
                var path = featured[(featuredIndex + 1) % featured.length].backdrop_path;
                if (!path) return;
                var url = image(path, 'w1280');
                if (warmImage && warmImage.src === url) return;
                warmImage = new window.Image();
                warmImage.src = url;
            }, 1400);
        }
        var heroParts = {}, alternateEntry = false;
        function part(selector) {
            return heroParts[selector] || (heroParts[selector] = html.find(selector));
        }
        function setHero(card, type, direction) {
            if (page !== 'home') return;
            stopTrailer();
            var backdrop = image(card.backdrop_path || card.background_image || card.poster_path || card.img, 'w1280');
            cancelArt();
            var imageRun = ++backdropRun;
            pendingSlide = null;
            if (!direction) renderHero(card, type, direction);
            function ready() {
                if (destroyed || imageRun !== backdropRun) return;
                // Finish the visible slide and keep only the latest requested destination.
                if (direction && backdropTimer !== null) { pendingSlide = ready; return; }
                if (direction && current !== card) renderHero(card, type, direction);
                if (backdrop === currentBackdrop) return;
                var base = part('.lc-hero__image'), next = part('.lc-hero__next');
                var url = backdrop ? 'url("' + backdrop.replace(/["\\\n\r]/g, '') + '")' : 'none';
                function settle() {
                    base.addClass('lc-slide-reset').removeClass('lc-exit-left lc-exit-right').css('background-image', url);
                    next.addClass('lc-slide-reset').removeClass('is-visible lc-from-right lc-from-left').css('background-image', 'none');
                    if (animate && base[0]) void base[0].offsetWidth;
                    prepareGlass(backdrop);
                    base.removeClass('lc-slide-reset');
                    next.removeClass('lc-slide-reset');
                }
                var animate = currentBackdrop && !(tvScreen && rowIndex >= 0 && (html.hasClass('lc-lite-scroll') || html.hasClass('lc-rushing'))) && setting('lc_glass_motion') &&
                    !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
                currentBackdrop = backdrop;
                if (html[0].style && html[0].style.setProperty) html[0].style.setProperty('--lc-light-image', url);
                if (finishSlide) {
                    clearTimeout(backdropTimer);
                    finishSlide();
                }
                if (!animate) { settle(); return; }
                next.css('background-image', url);
                if (direction) next.addClass(direction > 0 ? 'lc-from-right' : 'lc-from-left');
                if (next[0]) void next[0].offsetWidth;
                if (direction) base.addClass(direction > 0 ? 'lc-exit-left' : 'lc-exit-right');
                next.addClass('is-visible');
                finishSlide = function () {
                    finishSlide = null;
                    if (destroyed) return;
                    settle();
                    backdropTimer = null;
                    var resume = pendingSlide;
                    pendingSlide = null;
                    if (resume) resume();
                };
                backdropTimer = setTimeout(finishSlide, 650);
            }
            if (backdrop && backdrop !== currentBackdrop && window.Image) {
                if (warmImage && warmImage.src === backdrop && warmImage.complete && warmImage.naturalWidth > 0) {
                    if (tvScreen && setting('lc_cache')) {
                        recentArt.unshift(warmImage);
                        if (recentArt.length > 2) recentArt.pop();
                    }
                    warmImage = null;
                    ready();
                    return;
                }
                if (tvScreen && recentArt.some(function (entry) {return entry.src === backdrop;})) {
                    metrics.hits++; ready(); return;
                }
                var preload = new window.Image();
                if (tvScreen) activeBackdrop = preload;
                preload.decoding = 'async';
                preload.onload = function () {
                    if (activeBackdrop === preload) activeBackdrop = null;
                    if (tvScreen && !destroyed && !paused && setting('lc_cache') && imageRun === backdropRun) {
                        recentArt.unshift(preload);
                        if (recentArt.length > 2) recentArt.pop();
                    }
                    preload.onload = preload.onerror = null;
                    ready();
                };
                preload.onerror = function () {
                    if (activeBackdrop === preload) activeBackdrop = null;
                    if (!destroyed && imageRun === backdropRun) {
                        backdrop = '';
                        ready();
                    }
                };
                preload.src = backdrop;
            } else ready();
        }

        function inWatchlist(card) {
            var fav = Lampa.Favorite;
            return !!(card && fav && fav.check && (fav.check(card) || {}).wath);
        }
        function refreshHeroSave() {
            var saved = inWatchlist(current);
            heroKeys[2].text(saved ? '✓' : '＋');
            heroKeys[2].attr('aria-pressed', String(saved));
            heroKeys[2].attr('aria-label', saved ? 'Убрать из «Буду смотреть»' : 'Добавить в «Буду смотреть»');
        }
        var watchlistPending = {};
        function toggleWatchlist(card, onChange) {
            if (!card || watchlistPending[card.id]) return;
            var fav = Lampa.Favorite, before, delays = [100, 200, 400, 800, 1500, 2000, 3000];
            function finish(message, changed) {
                delete watchlistPending[card.id];
                if (destroyed || paused) return;
                if (changed) {
                    refreshHeroSave();
                    if (onChange) onChange();
                }
                if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show(message);
            }
            function verify() {
                if (destroyed) return;
                var saved;
                try { saved = inWatchlist(card); } catch (ignore) {}
                if (saved === !before) return finish(saved ? 'Добавлено в «Буду смотреть»' : 'Убрано из «Буду смотреть»', true);
                if (!delays.length) return finish('Lampa не подтвердила изменение. Проверьте «Моё → Буду смотреть»');
                setTimeout(verify, delays.shift());
            }
            if (!fav || !fav.check || !fav.add || !fav.remove) return finish('Список «Буду смотреть» недоступен');
            watchlistPending[card.id] = true;
            try {
                before = inWatchlist(card);
                if (before) fav.remove('wath', card);
                else fav.add('wath', card);
            } catch (ignore) {
                if (before === undefined) return finish('Не удалось прочитать «Буду смотреть»');
            }
            // Synced bookmarks update after the Favorite event, unlike local lists.
            verify();
        }
        var resumeRun = 0, trailerRun = 0, previewDelay, previewTimeout, previewMedia, previewMessage, previewLive = false;
        function stopTrailer() {
            trailerRun++;
            clearTimeout(previewDelay); clearTimeout(previewTimeout);
            if (previewMessage) window.removeEventListener('message', previewMessage);
            if (previewMedia) {
                if (previewMedia.pause) previewMedia.pause();
                if (previewMedia.parentNode) previewMedia.parentNode.removeChild(previewMedia);
            }
            previewMessage = previewMedia = null;
            previewLive = false;
        }
        function scheduleTrailer() {
            stopTrailer();
            if (page !== 'home' || !current || !document.createElement || !setting('lc_hero_trailers') || rowIndex !== -1 || heroIndex !== 0) return;
            var ticket = trailerRun, card = current;
            function allowed() {
                return ticket === trailerRun && !paused && !destroyed && !document.hidden && ownsActive() && current === card &&
                    rowIndex === -1 && heroIndex === 0 && Lampa.Controller.enabled().name === 'content' && setting('lc_hero_trailers');
            }
            function fail() { if (ticket === trailerRun) stopTrailer(); }
            function show() {
                if (!allowed()) return fail();
                previewMedia.classList.add('lc-trailer-ready');
                clearTimeout(previewTimeout);
                previewTimeout = setTimeout(fail, 28000);
            }
            function attach(result) {
                if (!allowed()) return fail();
                var videos = (result && Array.isArray(result.results) ? result.results : []).filter(function (v) {
                    return v && v.type === 'Trailer' && ((v.site === 'YouTube' && /^[a-zA-Z0-9_-]{11}$/.test(v.key)) || /^https:\/\/[^\s]+\.mp4(\?|$)/i.test(v.url));
                });
                var v = videos.filter(function (item) { return item.official; })[0] || videos[0];
                if (!v) return fail();
                var yt = v.site === 'YouTube', media = previewMedia = document.createElement(yt ? 'iframe' : 'video');
                media.className = 'lc-trailer';
                media.tabIndex = -1;
                media.setAttribute('aria-hidden', 'true');
                media.onerror = fail;
                if (yt) {
                    var origin = 'https://www.youtube-nocookie.com';
                    media.allow = 'autoplay; encrypted-media';
                    media.referrerPolicy = 'strict-origin-when-cross-origin';
                    media.onload = function () {
                        if (allowed()) media.contentWindow.postMessage(JSON.stringify({event:'listening', id:'lc'}), origin);
                    };
                    previewMessage = function (event) {
                        if (event.origin !== origin || event.source !== media.contentWindow) return;
                        var msg;
                        try { msg = JSON.parse(event.data); } catch (ignore) { return; }
                        if (!msg) return;
                        if (msg.event === 'onError') return fail();
                        if (!msg.info || msg.event !== 'infoDelivery') return;
                        if (msg.info.playerState === 0 || msg.info.muted === false) return fail();
                        if (msg.info.playerState === 1 && !media.classList.contains('lc-trailer-ready')) show();
                    };
                    window.addEventListener('message', previewMessage);
                    media.src = origin + '/embed/' + v.key + '?autoplay=1&mute=1&controls=0&playsinline=1&enablejsapi=1&disablekb=1';
                } else {
                    media.muted = media.defaultMuted = media.playsInline = media.autoplay = true;
                    media.onplaying = show; media.onended = fail;
                    media.src = v.url;
                }
                html.find('.lc-hero__frames')[0].appendChild(media);
            }
            previewDelay = setTimeout(function () {
                if (!allowed() || !/^\d+$/.test(card.id) || (card.source && !/^(tmdb|cub)$/.test(card.source))) return;
                previewLive = true;
                previewTimeout = setTimeout(fail, 6500);
                if (card.videos && card.videos.results) attach(card.videos);
                else try { Lampa.Api.sources.tmdb.get(kind(card, currentType) + '/' + card.id + '/videos', {}, attach, fail); } catch (ignore) { fail(); }
            }, cinemaNumber('lc_preview_delay', 7, [3, 5, 7, 10]) * 1000);
        }
        function resumeCard(card, watch) {
            var server = Lampa.Torserver, rec = savedFile(card, watch), token = ++resumeRun, key = watchKey(), timer;
            function valid() { return token === resumeRun && !destroyed && !paused && ownsActive() && key === watchKey(); }
            function fallback() {
                if (!valid()) return;
                resumeRun++; clearTimeout(timer);
                openSources(card, kind(card, 'movie'), watch);
            }
            if (!rec || !server || !server.files || !server.url || !server.url() || !Lampa.Torrent || !Lampa.Torrent.open ||
                (Lampa.Platform && Lampa.Platform.is && Lampa.Platform.is('android') && !Lampa.Storage.field('internal_torrclient'))) return fallback();
            timer = setTimeout(fallback, 3200);
            try {
                server.files(rec.hash, function (result) {
                    if (!valid()) return;
                    if (!result || !Array.isArray(result.file_stats) || !result.file_stats.some(function (file) { return +file.id === rec.file; })) return fallback();
                    clearTimeout(timer);
                    pendingFile = { rec: rec, profile: key, expires: Date.now() + 12000 };
                    Lampa.Torrent.open(rec.hash, card);
                    resumeRun++;
                }, fallback);
            } catch (ignore) { pendingFile = null; fallback(); }
        }
        function quickMenu(card, type, watch, item) {
            stopTrailer();
            resumeRun++;
            var fav = Lampa.Favorite, liked = tasteMarked(card), later = inWatchlist(card);
            var options = [
                { title: watch ? 'Продолжить' : 'Смотреть', action: 'play' },
                { title: 'Подробнее', action: 'details' },
                { title: later ? 'Убрать из «Буду смотреть»' : 'Буду смотреть', action: 'later' },
                { title: liked ? 'Убрать из «Нравится»' : 'Нравится', action: 'like' },
                { title: 'Похожие', action: 'similar' },
                { title: 'Не интересно', action: 'hide' }
            ];
            if (/^\d+$/.test(String(card.id)) && /^(tmdb|cub)$/.test(card.source || 'tmdb')) {
                options.splice(2, 0, {title:kind(card, type) === 'tv' ? 'Киногид · сезоны и серии' : 'Киногид · о фильме', action:'guide'});
            }
            if (watch && (kind(card, type) !== 'tv' || +watch.episode > 0)) {
                options.splice(2, 0, {title: +watch.episode > 0 ? 'Отметить серию просмотренной · С' + Number(watch.season) + ' Э' + Number(watch.episode) : 'Отметить просмотренным', action:'watched'});
            }
            if (Lampa.Parser && Lampa.Parser.get && Lampa.Parser.get.lcEnhanced &&
                !(window.lampa_settings && window.lampa_settings.torrents_use === false) &&
                !(Lampa.Storage && Lampa.Storage.field && !Lampa.Storage.field('parser_use'))) {
                options.splice(1,0,{title:'Расширенный поиск',action:'deep'});
            }
            if (watch) options.push({ title: 'Убрать из «Продолжить просмотр»', action: 'forget' });
            function back() { Lampa.Controller.toggle('content'); }
            function rebuild(progressOnly) {
                if (progressOnly === true && refreshContinue()) return;
                if (page === 'personal_list') {
                    showPersonalList();
                    if (ownsActive()) Lampa.Controller.toggle('content');
                    return;
                }
                last = false; rowIndex = -1;
                if (page === 'home') { loading = false; load(); }
                else if (page === 'favorite') showPersonal();
            }
            Lampa.Select.show({ title: safe(card.title || card.name), items: options, onBack: back, onSelect: function (choice) {
                back();
                if (destroyed || paused) return;
                var medium = kind(card, type), act = choice.action;
                if (act === 'play') return watch ? resumeCard(card, watch) : openSources(card, medium);
                if (act === 'deep') return cinemaSearchMenu(card,medium === 'tv',back);
                if (act === 'guide') return openGuide(card, medium, watch);
                if (act === 'details') return openCard(card, medium);
                if (act === 'similar') return openCollection({title:'Похожие на «' + (card.title || card.name) + '»', path:medium + '/' + card.id + '/similar', type:medium});
                if (act === 'later' && fav) {
                    toggleWatchlist(card, page === 'favorite' || (page === 'personal_list' && object.cinema_list === 'wath') ? rebuild : null);
                }
                if (act === 'like') {
                    var marked = updateTaste(card, liked);
                    item.find('.lc-taste-badge').toggleClass('is-selected', marked);
                    if (page === 'favorite' || page === 'personal_list') rebuild();
                }
                if (act === 'hide') {
                    var feedback = recommendationFeedback(), key = recommendationKey(card);
                    if (feedback.hidden.indexOf(key) < 0) feedback.hidden.unshift(key);
                    feedback.hidden = feedback.hidden.slice(0, 200);
                    Lampa.Storage.set('lc_recommend_feedback', feedback); changedTaste();
                    if (page === 'home') rebuild();
                }
                if (act === 'watched') {
                    var ok = false;
                    try { ok = markWatched(card, watch); } catch (ignore) {}
                    if (ok) rebuild(true);
                    if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show(ok ? (+watch.episode > 0 ? 'Серия просмотрена' : 'Фильм просмотрен') : 'Не удалось сохранить отметку');
                }
                if (act === 'forget') {
                    var link = Lampa.Timeline && Lampa.Timeline.link(card, 0, 0);
                    if (link) saveWatch(link.card, {hidden:true});
                    rebuild(true);
                }
            } });
        }
        function bindQuick(item, card, type, watch) {
            function open() { quickMenu(card, type, watch, item); }
            item.on('hover:long', open);
            item.on('contextmenu', function (e) { e.preventDefault(); open(); });
        }
        function heroSources() { openSources(current, currentType); }
        function openSources(current, currentType, target, query) {
            if (!current) return;
            var field = function (key) { return Lampa.Storage && Lampa.Storage.field && Lampa.Storage.field(key); };
            if ((window.lampa_settings && window.lampa_settings.torrents_use === false) || (Lampa.Storage && Lampa.Storage.field && !field('parser_use'))) {
                openCard(current, currentType);
                return;
            }
            var movie = {};
            Object.keys(current).forEach(function (key) { movie[key] = current[key]; });
            movie.title = movie.title || movie.name;
            movie.original_title = movie.original_title || movie.original_name || movie.title;
            var terms = { df: movie.original_title, lg: movie.title, year: String(movie.release_date || movie.first_air_date || '').slice(0, 4) };
            var search = String(field('parse_lang') || 'df').split('_').map(function (key) { return terms[key]; }).filter(Boolean).join(' ');
            var params = { component:'torrents', title:'Источники', url:'', movie:movie, search:search || movie.title,
                search_one:movie.title, search_two:movie.original_title, page:1, cinema_origin:true };
            if (currentType === 'tv' && target && +target.season > 0 && +target.episode > 0) {
                params.cinema_target = {season:+target.season,episode:+target.episode};
                if (query) params.search = params.search_one = params.search_two = query;
            }
            Lampa.Activity.push(params);
        }
        function renderHero(card, type, direction) {
            var renderStart = measureStart();
            var title = card.title || card.name || card.original_title || card.original_name || 'Без названия';
            var date = card.release_date || card.first_air_date || '';
            current = card;
            currentType = type;
            scheduleTrailer();
            var logo = part('.lc-hero__logo'), titleNode = part('.lc-title'), logoKey = kind(card, type) + ':' + card.id;
            logo.addClass('lc-hidden'); titleNode.removeClass('lc-hidden');
            titleNode.text(title);
            refreshHeroSave();
            var medium = kind(card, type), genre = card.genres && card.genres[0] && card.genres[0].name;
            if (!genre && card.genre_ids) GENRES.some(function (entry) {
                if (entry[medium] && entry[medium] === card.genre_ids[0]) { genre = entry.title; return true; }
            });
            var minutes = Number(card.runtime);
            var meta = [date && String(date).slice(0, 4), medium === 'tv' ? 'Сериал' : 'Фильм', genre];
            if (minutes > 0) meta.push((minutes >= 60 ? Math.floor(minutes / 60) + ' ч ' : '') + (minutes % 60 ? minutes % 60 + ' мин' : ''));
            if (typeof card.age === 'string' && /^\d{1,2}\+$/.test(card.age)) meta.push(card.age);
            part('.lc-meta').text(meta.filter(Boolean).join('  ·  '));
            part('.lc-hero__rating').html(ratingBadge(card));
            part('.lc-description').text(card.overview || '');
            part('.lc-eyebrow').text(card._lc_reason || 'ПОПУЛЯРНОЕ В TMDB');
            if (direction && setting('lc_glass_motion')) {
                var heroContent = part('.lc-hero__content');
                heroContent.removeClass('lc-enter-right lc-enter-left');
                alternateEntry = !alternateEntry;
                heroContent.toggleClass('lc-enter-alt',alternateEntry);
                heroContent.addClass(direction > 0 ? 'lc-enter-right' : 'lc-enter-left');
            }
            measureEnd('Баннер',renderStart);
            function applyLogo(path) { if (!destroyed && current === card && path) { logo.attr('src', image(path, 'w500')).removeClass('lc-hidden'); titleNode.addClass('lc-hidden'); } }
            var key = artworkKey(logoKey), cached = cachedArtwork(key), generation = cacheGeneration;
            if (cached !== undefined) applyLogo(cached);
            else if (card.id && /^\d+$/.test(String(card.id))) {
                var pendingKey = generation + ':' + runId + ':' + logoKey;
                var ticket = {apply:applyLogo};
                if (logoPending[pendingKey]) {
                    logoPending[pendingKey].apply = applyLogo;
                    return;
                }
                logoPending[pendingKey] = ticket;
                var releaseLogo = function () {
                    if (logoPending[pendingKey] === ticket) delete logoPending[pendingKey];
                };
                try { Lampa.Api.sources.tmdb.get(kind(card, type) + '/' + card.id + '/images', {}, function (data) {
                    var logos = data && Array.isArray(data.logos) ? data.logos.filter(Boolean) : [];
                    var chosen = logos.filter(function (entry) { return entry.file_path && entry.iso_639_1 === 'ru'; })[0] || logos.filter(function (entry) { return entry.file_path && entry.iso_639_1 === 'en'; })[0] || logos.filter(function (entry) { return entry.file_path && !entry.iso_639_1; })[0];
                    releaseLogo();
                    if (destroyed) return;
                    var path = chosen ? chosen.file_path : '';
                    if (data && Array.isArray(data.logos)) rememberArtwork(key, path, generation);
                    ticket.apply(path);
                }, releaseLogo); } catch (ignore) { releaseLogo(); }
            }
        }

        function showFeatured(index, direction) {
            if (!featured.length) return;
            featuredIndex = (index + featured.length) % featured.length;
            warmNext();
            setHero(featured[featuredIndex], 'movie', direction);
            var dots = '<span>‹ &nbsp;</span>';
            var i;
            for (i = 0; i < featured.length; i++) dots += '<span class="lc-dot' + (i === featuredIndex ? ' active' : '') + '"></span>';
            dots += '<span>&nbsp; ›</span>';
            html.find('.lc-hero__pagination').html(dots);
        }

        function openPage(page, direction) {
            if (page === 'settings') { openDashboard(); return; }
            if (object.cinema_page === page || (!object.cinema_page && page === 'home')) return;
            var destination = { component: ID, title: 'Lampa Cinema', cinema_page: page, page: 1 };
            if (direction) {
                destination.cinema_nav_focus = true;
                destination.cinema_transition = direction > 0 ? 'next' : 'prev';
                if (Lampa.Activity.replace) { Lampa.Activity.replace(destination, true); return; }
            }
            Lampa.Activity.push(destination);
        }

        html.find('.lc-nav__item').each(function (index) {
            var item = $(this);
            navItems.push(item);
            item.on('hover:focus', function () { stopTrailer(); resumeRun++; rowIndex = -2; navIndex = index; markFocus(item); var node = item[0], indicator = html.find('.lc-nav__indicator'); if (node && node.offsetWidth) { var position = 'translateX(' + node.offsetLeft + 'px)'; html.find('.lc-nav').addClass('has-indicator'); indicator.css({ width: node.offsetWidth + 'px', transform: position, '-webkit-transform': position, opacity: 1 }); } scroll.update(html, false); });
            item.on('hover:enter', function () { openPage(item.attr('data-page')); });
        });

        function wideHome() {
            return page === 'home' && window.innerWidth > 800 && window.innerWidth > window.innerHeight;
        }
        function positionHome(element) {
            if (page !== 'home') return;
            var panel = content[0], row = element && element[0];
            if (rowIndex < 0 || !wideHome()) {
                setBrowsing(false);
                if (panel) panel.scrollTop = 0;
                return;
            }
            setBrowsing(true);
            while (row && row.parentNode !== panel) row = row.parentNode;
            if (row && panel) panel.scrollTop = row.offsetTop;
        }
        function markFocus(element, sameStrip) {
            cancelCardPreview();
            if (!sameStrip) {
                positionHome(element);
                queueWindow();
            }
            if (!sameStrip) alignedStrip = null;
            if (visualFocus && visualFocus !== element) visualFocus.removeClass('focus');
            visualFocus = element;
            last = element;
            element.addClass('focus');
        }
        function focus(element, card, type, strip) {
            var wide = wideHome();
            var insideRows = wide && !!alignedStrip;
            var sameStrip = insideRows && strip === alignedStrip;
            resumeRun++;
            if (!sameStrip) stopTrailer();
            var box = strip && strip[0], target = element[0], row = navigationRows[rowIndex], nextLeft;
            if (box && target) {
                if (tvScreen && wide && columnIndex === 0) nextLeft = 0;
                else {
                    var g = null;
                    if (tvScreen && wide && row) {
                        if (!row.geometry) row.geometry = {};
                        g = row.geometry[columnIndex];
                    }
                    if (!g) {
                        g = {left:target.offsetLeft-box.offsetLeft,width:target.offsetWidth};
                        if (tvScreen && wide && row) row.geometry[columnIndex] = g;
                    }
                    var currentLeft = box.scrollLeft;
                    if (g.left < currentLeft + 20) nextLeft = Math.max(0,g.left-20);
                    else if (g.left + g.width > currentLeft + box.clientWidth - 20) nextLeft = g.left + g.width - box.clientWidth + 35;
                }
            }
            if (row && queuedPosters) {
                row.posterDirection = columnIndex < row.previousColumn ? -1 : 1;
                row.previousColumn = columnIndex;
            }
            var repeating = page === 'home' && movingQuickly();
            markFocus(element, sameStrip);
            if (!sameStrip) {
                navBar.removeClass('has-indicator');
                navIndicator.css('opacity', 0);
            }
            if (wide && strip) alignedStrip = strip;
            if (card && page === 'home') queueCardPreview(element, card, type, repeating);
            if (nextLeft !== undefined) box.scrollLeft = nextLeft;
            // The inner panel already moved vertically. The outer Lampa scroll stays at the top.
            if (insideRows) return;
            if (page === 'search' && rowIndex >= 0 && rowIndex <= searchResultsStart && rowIndex !== searchHistoryRow && rowIndex !== searchHistoryClearRow && window.innerWidth > 600) scroll.update(html, false);
            else if (wideHome() || (page === 'guide' && rowIndex === 0)) scroll.update(html, false);
            else scroll.update(element, true);
        }

        function episodeArtwork(item, path) {
            var run = runId;
            function paint(file) {
                if (!destroyed && runId === run) item.find('.lc-continue-art').attr('src', image(file, 'w500'));
            }
            var key = artworkKey(path), cached = cachedArtwork(key), generation = cacheGeneration;
            if (cached) return paint(cached);
            try {
                Lampa.Api.sources.tmdb.get(path, {}, function (data) {
                    if (destroyed || run !== runId || !data || !data.still_path) return;
                    rememberArtwork(key, data.still_path, generation);
                    paint(data.still_path);
                }, function () {});
            } catch (ignore) { /* Keep the series poster. */ }
        }
        var posterObserver;
        function stopPosterObserver() {
            if (posterObserver) posterObserver.disconnect();
            posterObserver = null;
        }
        function loadPosters(row) {
            if (!row || !row.pendingArt) return;
            if (posterObserver) posterObserver.unobserve(row.section[0]);
            var pending = row.pendingArt;
            row.pendingArt = null;
            pending.forEach(function (entry) {
                var img = entry.item.find('.lc-continue-art');
                if (queuedPosters && img[0] && img[0].tagName === 'IMG') {
                    posterJobs.push({node:img[0],url:entry.url,row:row,index:entry.index});
                } else img.attr('src',entry.url);
            });
            pumpPosters();
        }
        function observePosters() {
            stopPosterObserver();
            queuedPosters = !!(tvScreen && wideHome() && window.requestAnimationFrame && window.cancelAnimationFrame);
            if (queuedPosters || !tvScreen || !wideHome() || !window.IntersectionObserver) return;
            var run = runId;
            try {
                posterObserver = new window.IntersectionObserver(function (entries) {
                    if (destroyed || run !== runId) return;
                    entries.forEach(function (entry) {
                        if (!entry.isIntersecting && !(entry.intersectionRatio > 0)) return;
                        navigationRows.some(function (row) {
                            if (!row.section || row.section[0] !== entry.target) return false;
                            loadPosters(row);
                            return true;
                        });
                    });
                }, {root:content[0],rootMargin:Math.ceil(window.innerHeight * 0.75) + 'px 0px'});
            } catch (ignore) { posterObserver = null; }
        }
        function addRow(title, cards, type, options) {
            options = options || {};
            var valid = [];
            var i;
            for (i = 0; i < cards.length && valid.length < 10; i++) {
                if (cards[i] && cards[i].id && cards[i].media_type !== 'person' && (cards[i].title || cards[i].name)) {
                    var seenKey = kind(cards[i], type) + ':' + cards[i].id;
                    if (page !== 'home' || !homeSeen[seenKey] || options.continue || options.personalRow || options.ranked) { valid.push(cards[i]); if (page === 'home') homeSeen[seenKey] = true; }
                }
            }
            if (!valid.length) return;
            rowCount++;
            var section = $('<section class="lc-row"><div class="lc-row__title">' + safe(title) + '</div><div class="lc-strip"></div></section>');
            var strip = section.find('.lc-strip');
            if (options.ranked) section.addClass('lc-top-ten');
            if (options.continue) strip.addClass('lc-watch-strip');
            var navigationRow = [];
            navigationRow.section = section;
            navigationRow.rowPath = options.continue ? '__continue' : options.rowPath;
            // Progress rows can be replaced in place and episode stills override their poster.
            if ((queuedPosters || (posterObserver && rowCount > 3)) && !options.continue && options.rowPath !== '__first' && options.rowPath !== '__episodes') navigationRow.pendingArt = [];
            var tastes = options.tastes, timelineIndex = options.continue ? (options.timelineIndex || continueTimelineIndex()) : null;
            navigationRows.push(navigationRow);
            valid.forEach(function (card, column) {
                if (!options.continue && !tastes) tastes = tasteIndex();
                var titleText = card.title || card.name || '';
                var date = card.release_date || card.first_air_date || '';
                var art = options.wide && card.backdrop_path ? card.backdrop_path : (card.poster_path || card.poster || card.img);
                var poster = image(art, options.wide ? 'w500' : 'w342');
                var watch = options.continue ? options.details[cards.indexOf(card)] : null;
                var progress = watch ? watch.progress : 0;
                var className = options.continue ? ' lc-card--continue' : (options.wide ? ' lc-card--wide' : '') + (options.ranked ? ' lc-card--ranked' : '');
                var markup = '<div class="lc-card selector' + className + '">' + (options.ranked ? '<span class="lc-rank" aria-hidden="true">' + (cards.indexOf(card) + 1) + '</span>' : '') + '<div class="lc-poster">' + (poster && !navigationRow.pendingArt ? '<img class="lc-continue-art" loading="lazy" src="' + safe(poster) + '" alt="">' : '<img class="lc-continue-art" loading="lazy" alt="">') + (options.continue ? '<span class="lc-continue-play" aria-hidden="true">▶</span>' : kindBadge(card, type) + ratingBadge(card) + tasteBadge(card, tastes)) + (progress ? '<div class="lc-progress"><span style="width:' + progress + '%"></span></div>' : '') + '</div><div class="lc-card__title">' + safe(titleText) + '</div><div class="lc-card__meta">' + safe(watch ? continueCaption(watch) : (date ? String(date).slice(0, 4) : (kind(card, type) === 'tv' ? 'Сериал' : 'Фильм'))) + '</div></div>';
                var item = $(markup);
                if (navigationRow.pendingArt && poster) navigationRow.pendingArt.push({item:item, url:poster, index:column});
                item.cinemaKey = recommendationKey(card);
                if (page === 'home' && !watch && !options.upcoming) item.cinemaPick = card;
                if (watch && watch.next) item.find('.lc-poster').append('<span class="lc-episode-tag">Следующая серия</span>');
                if (watch && watch.season != null && watch.episode != null && /^\d+$/.test(String(card.id)) && (!card.source || card.source === 'tmdb' || card.source === 'cub')) {
                    episodeArtwork(item, 'tv/' + card.id + '/season/' + watch.season + '/episode/' + watch.episode);
                }
                if (options.upcoming && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
                    var parts = date.split('-');
                    item.find('.lc-card__meta').text('Премьера · ' + parts.reverse().join('.'));
                }
                bindQuick(item, card, type, watch);
                navigationRow.push(item);
                item.on('hover:focus', function () { loadPosters(navigationRow); rowIndex = navigationRows.indexOf(navigationRow); columnIndex = column; focus(item, card, type, strip); });
                item.on('hover:enter', function () { if (watch) resumeCard(card, watch); else openSelection(card, type); });
                strip.append(item);
            });
            if (options.row || options.personal) {
                var more = $('<div class="lc-card selector' + (options.wide ? ' lc-card--wide' : '') + '"><div class="lc-poster lc-more">Посмотреть всё &nbsp;›</div><div class="lc-card__title">' + safe(title) + '</div></div>');
                var moreColumn = navigationRow.length;
                navigationRow.push(more);
                more.on('hover:focus', function () { loadPosters(navigationRow); rowIndex = navigationRows.indexOf(navigationRow); columnIndex = moreColumn; focus(more, null, type, strip); });
                more.on('hover:enter', function () {
                    if (options.personal) Lampa.Activity.push({ component: ID, title: title, cinema_page: 'personal_list', cinema_list: options.personal, page: 1 });
                    else openCollection(options.row);
                });
                strip.append(more);
            }
            content.append(section);
            if (queuedPosters && rowCount <= 4) loadPosters(navigationRow);
            if (posterObserver && navigationRow.pendingArt) {
                try { posterObserver.observe(section[0]); }
                catch (ignore) {
                    stopPosterObserver();
                    navigationRows.forEach(loadPosters);
                }
            }
            if (page === 'home' && !current) setHero(valid[0], type);
        }

        var lastPick;
        function surprise() {
            var pool = [], used = {}, hidden = recommendationFeedback().hidden;
            if (setting('lc_recommend_personal') && Lampa.Favorite && Lampa.Favorite.get) {
                try { (Lampa.Favorite.get({type:'history'}) || []).forEach(function (c) { if (c) used[recommendationKey(c)] = true; }); }
                catch (ignore) {}
            }
            navigationRows.forEach(function (row) {
                row.forEach(function (node) {
                    var c = node.cinemaPick, key = node.cinemaKey;
                    if (!c || used[key] || hidden.indexOf(key) >= 0 || !/^\d+$/.test(String(c.id)) || !/^(tmdb|cub)$/.test(c.source || 'tmdb')) return;
                    used[key] = true; pool.push(c);
                });
            });
            if (pool.length > 1) pool = pool.filter(function (c) { return recommendationKey(c) !== lastPick; });
            if (!pool.length) {
                if (Lampa.Noty && Lampa.Noty.show) Lampa.Noty.show('Нет новых вариантов в подборках');
                return;
            }
            var pick = pool[Math.floor(Math.random() * pool.length)];
            lastPick = recommendationKey(pick);
            openGuide(pick, kind(pick,'movie'));
        }
        function addMood() {
            var moods = ['Комедии', 'Приключения', 'Мелодрамы', 'Фантастика', 'Детективы', 'Ужасы'];
            var section = $('<section class="lc-row lc-mood"><div class="lc-row__title">Выберите настроение</div><div class="lc-strip"></div></section>');
            var strip = section.find('.lc-strip'), row = [];
            row.rowPath = '__mood';
            row.section = section;
            navigationRows.push(row); rowCount++;
            moods.forEach(function (name, column) {
                var genre = GENRES.filter(function (entry) { return entry.title === name; })[0], art = CATEGORY_ART[name];
                var item = $('<div class="lc-mood-card selector" style="--lc-mood-color:' + art[0] + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + art[1] + '</svg><span>' + safe(name) + '</span></div>');
                item.attr('data-mood', String(genre.movie));
                row.push(item);
                item.on('hover:focus', function () { rowIndex = navigationRows.indexOf(row); columnIndex = column; focus(item, null, 'movie', strip); });
                item.on('hover:enter', function () { Lampa.Activity.push({ component: ID, title: genre.title, cinema_page: 'browse', cinema_mixed: true, cinema_genre_movie: genre.movie || '', cinema_genre_tv: genre.tv || '', page: 1 }); });
                strip.append(item);
            });
            var random = $('<div class="lc-mood-card selector" style="--lc-mood-color:111,117,208"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z"/></svg><span>Удиви меня</span></div>');
            random.on('hover:focus', function () { rowIndex = navigationRows.indexOf(row); columnIndex = row.length - 1; focus(random,null,'movie',strip); });
            random.on('hover:enter', surprise);
            row.push(random); strip.append(random);
            content.append(section);
        }

        var progressSlots = [], episodeRefreshTimer;
        function refreshContinue() {
            if (page !== 'home' || loading || failedRows || !progressSlots.length || !rowCount || editorClose) return false;
            var selected = navigationRows[rowIndex], key = last && last.cinemaKey, replacement, offset = 0;
            var seriesRows, index = continueTimelineIndex(), hidden = recommendationFeedback().hidden, history = [];
            try {
                if (setting('lc_recommend_personal') && Lampa.Timeline && Lampa.Favorite && Lampa.Favorite.get) {
                    history = (Lampa.Favorite.get({type:'history'}) || []).filter(Boolean);
                }
                // Slots also record empty rows, so a new episode can reappear in its configured position.
                for (var i = 0; i < progressSlots.length; i++) {
                    var slot = progressSlots[i], item = slot.item;
                    slot.index += offset;
                    var old = navigationRows[slot.index], prior = old && old.rowPath === item.path ? old : null;
                    var before = navigationRows.length;
                    if (item.path === '__continue') {
                        if (!addContinue(index)) return false;
                    } else {
                        if (!seriesRows) seriesRows = seriesProgress(history, index);
                        var cards = seriesRows[item.path].filter(function (card) {
                            return hidden.indexOf(recommendationKey(card)) < 0;
                        });
                        addRow(item.title, cards, item.type, {wide:item.wide, personalRow:true, rowPath:item.path});
                    }
                    var fresh = navigationRows.length > before ? navigationRows.pop() : null;
                    if (fresh) {
                        if (old) old.section.before(fresh.section);
                        navigationRows.splice(slot.index, 0, fresh);
                        offset++;
                    }
                    if (prior) {
                        if (prior === selected) replacement = slot.index;
                        prior.section.remove();
                        navigationRows.splice(navigationRows.indexOf(prior), 1);
                        rowCount--; offset--;
                    }
                }
            } catch (error) {
                if (window.console && console.warn) console.warn('[Lampa Cinema] progress refresh failed', error);
                return false;
            }
            if (!navigationRows.length) return false;
            renderedRevision = externalRevision;
            homeNavigationDirty = true;
            if (replacement !== undefined) {
                var target = navigationRows[Math.min(replacement, navigationRows.length - 1)];
                loadPosters(target);
                rowIndex = navigationRows.indexOf(target);
                columnIndex = Math.min(columnIndex, target.length - 1);
                if (key) target.some(function (item, index) {
                    if (item.cinemaKey !== key) return false;
                    columnIndex = index; return true;
                });
                last = target[columnIndex];
            } else if (selected) rowIndex = navigationRows.indexOf(selected);
            queueWindow();
            if (ownsActive() && !paused && started) {
                Lampa.Controller.collectionSet(scroll.render());
                if (replacement !== undefined) Lampa.Controller.collectionFocus(last, scroll.render());
                else if (selected) positionHome(last);
            }
            return true;
        }
        function addContinue(homeIndex) {
            try {
                if (!Lampa.Favorite || !Lampa.Favorite.continues) return;
                var cards = [].concat(Lampa.Favorite.continues('movie') || [], Lampa.Favorite.continues('tv') || [], Lampa.Favorite.continues('anime') || []);
                if (Lampa.Favorite.get) {
                    var eligible = {};
                    var historyKey = function (card) { return kind(card,'movie') + ':' + card.id + ':' + (card.source || 'tmdb'); };
                    cards.forEach(function (card) { if (card && card.id) eligible[historyKey(card)] = true; });
                    cards = (Lampa.Favorite.get({ type: 'history' }) || []).filter(function (card) { return card && eligible[historyKey(card)]; });
                }
                var timelineIndex = homeIndex || continueTimelineIndex(), completed = creditsCompleted();
                var records = watchState(), details = [], run = runId;
                cards = cards.filter(function (card) {
                    if (!card) return false;
                    var info = continueDetails(card, timelineIndex);
                    var watch = watchInfo(card, info, records, completed);
                    if (info.progress >= 100 && info.episode && (!card.source || card.source === 'tmdb' || card.source === 'cub') &&
                        Lampa.Api && Lampa.Api.sources && Lampa.Api.sources.tmdb && Lampa.Timeline && Lampa.Timeline.link) {
                        var link = Lampa.Timeline.link(card, 0, 0), id = link && link.card;
                        if (id && !completed[id] && !(records[id] && (records[id].hidden || records[id].next)) && (!showCache[id] || Date.now() - showCache[id].at > 300000)) {
                            var lookup = showCache[id] = { at: Date.now(), data: showCache[id] && showCache[id].data };
                            Lampa.Api.sources.tmdb.get('tv/' + card.id, {}, function (data) {
                                if (!data || !data.last_episode_to_air || showCache[id] !== lookup) return;
                                lookup.data = data;
                                var newer = watchInfo(card, info, records, completed);
                                if (JSON.stringify(newer) === JSON.stringify(watch)) return;
                                if (destroyed || run !== runId) return;
                                if (paused) { renderedRevision = -1; return; }
                                if (episodeRefreshTimer) return;
                                episodeRefreshTimer = setTimeout(function () {
                                    episodeRefreshTimer = null;
                                    if (destroyed || run !== runId) return;
                                    if (paused || !ownsActive()) { renderedRevision = -1; return; }
                                    if (editorClose || (Lampa.Controller.enabled && Lampa.Controller.enabled().name !== 'content')) {
                                        renderedRevision = -1;
                                        return;
                                    }
                                    if (page === 'home') {
                                        if (!refreshContinue()) { loading = false; load(); }
                                    }
                                    else if (page === 'favorite') showPersonal();
                                }, 100);
                            }, function () {});
                        }
                    }
                    if (watch) details.push(watch);
                    return !!watch;
                });
                addRow('Продолжить просмотр', cards, 'movie', { wide: true, continue: true, details: details, timelineIndex: timelineIndex });
                return true;
            } catch (error) {
                if (window.console && console.warn) console.warn('[Lampa Cinema] continue unavailable', error);
            }
        }

        function setting(name) { return !Lampa.Storage || Lampa.Storage.get(name, true) !== false; }
        function updateShell(active) {
            $('body').toggleClass('lc-shell-active', !!active && setting('lc_hide_header'));
            $('body').toggleClass('lc-headless', !!active && setting('lc_hide_header'));
            $('body').toggleClass('lc-reduce-blur', !!active && !setting('lc_glass_blur'));
            $('body').toggleClass('lc-motion-off', !!active && !setting('lc_glass_motion'));
            var opacity = Lampa.Storage.get('lc_glass_opacity', 'medium');
            $('body').toggleClass('lc-glass-low', active && opacity === 'low').toggleClass('lc-glass-high', active && opacity === 'high');
            html.toggleClass('lc-light', !!active && setting('lc_glass_blur') && Lampa.Storage.get('lc_adaptive_light', false) === true);
            if (tvScreen) html.toggleClass('lc-lite-scroll', !setting('lc_tv_motion'));
            if (active && Lampa.Storage.get('lc_meter',false)) startMeter();
            else stopMeter();
            if (Lampa.Layer && Lampa.Layer.update) Lampa.Layer.update();
        }
        var dashboardGroup = 0, dashboardRow = 0;
        var defaults = {
            lc_sleep:0, lc_remaining:false, lc_meter:false, lc_tv_motion:true, lc_auto_start: true, lc_hide_header: true, lc_glass_blur: true, lc_glass_opacity: 'medium',
            lc_glass_motion: true, lc_hero_trailers: true, lc_preview_delay: 7, lc_rotation: 8,
            lc_skip_mode:2, lc_skip_online:false, lc_skip_subs:true, lc_skip_recap:true, lc_skip_protect:true,
            lc_finished_percent: 90, lc_min_seconds: 60, lc_next_delay: 10,
            lc_recommend_personal: true, lc_save_search: true, lc_cache: true, lc_warm: true, lc_adaptive_light: false, lc_guide: false
        };
        function resetCinema() {
            skipCache=[];
            Lampa.Storage.set('lc_skip_choices_'+watchKey(),[]);
            Object.keys(defaults).forEach(function (key) { Lampa.Storage.set(key, defaults[key]); });
            Lampa.Storage.set('lc_layout', {});
            layoutDirty = true;
            changedTaste(); updateShell(true); restartCarousel();
        }
        function openDashboard() {
            if (editorClose || destroyed) return;
            stopTrailer();
            cancelCardPreview();
            clearTimeout(warmTimer);
            html.addClass('lc-frozen');
            var pane = $('<div class="lc-editor-layer lc-dash"><div class="lc-dash-sheet"><div class="lc-dash-side"><strong>Cinema Glass</strong><div class="lc-dash-menu"></div><small>Версия ' + VERSION + '</small></div><div class="lc-dash-main"><div class="lc-dash-heading"></div><div class="lc-dash-list"></div><div class="lc-dash-tip"></div></div></div></div>');
            var menu = pane.find('.lc-dash-menu'), list = pane.find('.lc-dash-list'), tip = pane.find('.lc-dash-tip');
            var tabs = [], rows = [], inside = false, closed = false;
            var groups = [
                ['Основные', [
                    ['Запускать Cinema', 'При следующем запуске Lampa откроется Cinema.', 'lc_auto_start'],
                    ['Скрывать верхнюю панель', 'Оставить на экране только навигацию Cinema.', 'lc_hide_header'],
                    ['История поиска', 'Сохранять последние восемь запросов. При отключении список скрывается.', 'lc_save_search'],
                    ['Вкладки и подборки', 'Порядок, видимость и число категорий в ряду.', 'layout'],
                    ['Быстрое меню', 'Прежнее меню Cinema, настройки Lampa и переход в обычную Lampa.', 'quick'],
                    ['Клавиатура Lampa', 'OK переключает встроенную клавиатуру и системную клавиатуру телевизора. Действует во всей Lampa.', 'keyboard_type']
                ]],
                ['Оформление', [
                    ['Размытие стекла', 'Отключите размытие, если телевизор замедляется при прокрутке.', 'lc_glass_blur'],
                    ['Прозрачность', 'Изменяет прозрачность стеклянных поверхностей.', 'lc_glass_opacity', ['low','medium','high'], ['Меньше','Средняя','Больше']],
                    ['Анимация стекла', 'Отключите для более спокойных переходов.', 'lc_glass_motion'],
                    ['Открывать киногид', 'OK на фильме или сериале откроет киногид. Карточка Lampa останется доступна внутри.', 'lc_guide'],
                    ['Свет от баннера', 'Добавляет мягкий отблеск фонового изображения. Работает с размытием стекла.', 'lc_adaptive_light']
                ]],
                ['Главная', [
                    ['Смена баннера', 'Интервал автоматической смены фильмов. Вручную можно листать в любом режиме.', 'lc_rotation', [0,8,12,20], ['Вручную','8 с','12 с','20 с']],
                    ['Трейлеры в баннере', 'Воспроизводить доступный трейлер при фокусе на кнопке просмотра.', 'lc_hero_trailers'],
                    ['Задержка трейлера', 'Отсчёт начинается при выборе фильма в баннере.', 'lc_preview_delay', [3,5,7,10]],
                    ['Персонализация', 'Использовать историю, отметки и списки для подбора фильмов.', 'lc_recommend_personal'],
                    ['Настроить рекомендации', 'Выберите любимые фильмы и сериалы.', 'taste']
                ]],
                ['Просмотр', [
                    ['Считать просмотренным', 'Порог по позиции плеера. Реальные метки титров и ручная отметка учитываются отдельно.', 'lc_finished_percent', [85,90,95,100]],
                    ['Добавить в продолжение', 'Минимальное время просмотра при известной позиции. Для ViMu нужен ответ плеера.', 'lc_min_seconds', [15,30,60,120]],
                    ['До следующей серии', 'Обратный отсчёт во встроенном плеере при наличии метки титров и следующей серии.', 'lc_next_delay', [5,10,15,20]],
                    ['Smart Skip', 'Встроенный плеер и ViMu с Companion. Умный режим запоминает выбор для сериала. Автопропуск можно отменить кнопкой «Назад» за 4 секунды.', 'lc_skip_mode', [0,1,2,3], ['Выкл.','Кнопка','Умный','Авто']],
                    ['Повтор прошлых серий', 'Учитывать метки повторов отдельно от заставок.', 'lc_skip_recap'],
                    ['Онлайн-метки', 'Отправлять ID сериала, сезон и серию в TheIntroDB, IntroDB и IntroHater. Применяется при новом запуске.', 'lc_skip_online'],
                    ['Подсказки по субтитрам', 'Паузы в доступных субтитрах дают только кнопку, без автопропуска.', 'lc_skip_subs'],
                    ['Сцены после титров', 'При известной сцене или раннем конце титров переход к следующей серии только вручную.', 'lc_skip_protect']
                ]],
                ['Скорость', [
                    ['Кеш каталога', 'Хранить подборки и адреса логотипов и кадров серий пять минут. История и списки загружаются отдельно.', 'lc_cache'],
                    ['Следующий баннер', 'Заранее загрузить один следующий фон при автоматической смене.', 'lc_warm'],
                    ['Быстрый режим', 'Отключить размытие, анимацию, свет, трейлеры и предзагрузку. Включить кеш.', 'fast'],
                    ['Обычный режим', 'Вернуть стандартные параметры эффектов и загрузки.', 'normal'],
                    ['Очистить кеш', 'Удалить подборки и адреса изображений из кеша Cinema. Списки и история сохранятся.', 'clearCache'],
                    ['Эффекты при прокрутке ТВ', 'Блики, анимация карточек и стекло на значках выбранного фильма. Переход между рядами всегда мгновенный.', 'lc_tv_motion'],
                    ['Счётчик производительности', 'Кадры в секунду, задержка до кадра, элементы экрана и очередь постеров. Повторное нажатие скроет панель.', 'lc_meter']
                ]],
                ['Система', [
                    ['Диагностика', 'Загрузка главной и последние 12 операций от 34 мс на этом экране при включённом счётчике.', 'info'],
                    ['Настройки Lampa', 'Выбор плеера, источников и другие системные параметры.', 'nativeSettings'],
                    ['Обычная Lampa', 'Перейти на стандартную главную страницу Lampa.', 'nativeHome'],
                    ['Сбросить настройки', 'Вернуть исходное оформление и параметры Cinema. История и списки сохранятся.', 'reset']
                ]],
                ['Companion', [
                    ['Подключить ViMu', 'Для Android TV. Установите Companion с ivanesterenkko.github.io/lampa-cinema/tv.apk и получите код на телевизоре.', 'pairTV'],
                    ['Проверить связь', 'Проверяет связь с Companion на этом ТВ. Тест плеера доступен в самом приложении.', 'pingTV'],
                    ['Таймер сна', 'Для каждого нового запуска ViMu. Работает, если плеер поддерживает команду паузы.', 'lc_sleep',[0,15,30,60],['Выкл.','15 мин','30 мин','60 мин']],
                    ['Оставшееся время', 'Показывать при запуске и каждые 15 минут. Нужно разрешение поверх видео.', 'lc_remaining'],
                    ['Отключить', 'Остановить сеанс и удалить ключ связи на этом устройстве.', 'unlinkTV']
                ]]
            ];
            function close(returnFocus) {
                if (closed) return;
                closed = true; editorClose = null; pane.remove();
                html.removeClass('lc-frozen');
                if (!destroyed && !paused) {pumpPosters(); queueWindow(); prepareGlass(currentBackdrop);}
                if (returnFocus && ownsActive() && !destroyed) {
                    if (layoutDirty) Lampa.Activity.replace({}, false);
                    else Lampa.Controller.toggle('content');
                }
            }
            function resume() { if (!destroyed && ownsActive()) openDashboard(); }
            function activate(def) {
                if (closed) return;
                var key = def[2], values = def[3];
                if (key === 'keyboard_type') {
                    var mode = Lampa.Storage.get(key, 'lampa') === 'integrate' ? 'lampa' : 'integrate';
                    Lampa.Storage.set(key, mode);
                    $('body').toggleClass('system--keyboard', mode === 'integrate');
                    paint(rows[dashboardRow], def);
                    return;
                }
                if (key === 'fast' || key === 'normal' || key === 'clearCache') {
                    if (key === 'clearCache') {
                        skipCache=[]; clearCatalogue(); recentArt = []; warmImage = null; metrics.hits = 0;
                        tip.text('Кеш каталога очищен.');
                    } else {
                        ['lc_glass_blur','lc_glass_motion','lc_hero_trailers','lc_adaptive_light','lc_warm','lc_cache','lc_tv_motion'].forEach(function (name) {
                            Lampa.Storage.set(name, key === 'fast' ? name === 'lc_cache' : defaults[name]);
                        });
                        updateShell(true);
                        rows.forEach(function (node, i) { paint(node, groups[dashboardGroup][1][i]); });
                        tip.text('Режим применён.');
                    }
                    return;
                }
                if (defaults.hasOwnProperty(key)) {
                    var value = values ? values[(values.indexOf(Lampa.Storage.get(key, defaults[key])) + 1) % values.length] : !Lampa.Storage.get(key, defaults[key]);
                    Lampa.Storage.set(key, value);
                    if (key === 'lc_rotation') restartCarousel();
                    if (key === 'lc_skip_online' && !value) skipCache = [];
                    if (key === 'lc_cache' && !value) {clearCatalogue(); recentArt = []; metrics.hits = 0;}
                    if (key === 'lc_recommend_personal') { changedTaste(); layoutDirty = true; }
                    if (key === 'lc_save_search' && page === 'search') layoutDirty = true;
                    if ((key === 'lc_finished_percent' || key === 'lc_min_seconds') && (page === 'home' || page === 'favorite')) layoutDirty = true;
                    updateShell(true);
                    paint(rows[dashboardRow], def);
                    return;
                }
                close(false);
                Lampa.Controller.toggle('content');
                if (key === 'pairTV' || key === 'pingTV' || key === 'unlinkTV') {
                    var op=key.slice(0,-2);
                    function send(code) {
                        if (op==='pair' && !/^[0-9]{8}$/.test(code)) {resume();return;}
                        companionRequest({op:op,code:code},function (r) {
                            var text=r?'Companion на связи':'Проверьте код, доступ к уведомлениям и локальную связь';
                            if (op==='pair' && r && r.key) text=companionLocal('key',r.key)?'ViMu подключён через Companion':'Не удалось сохранить ключ';
                            if (op==='unlink') {
                                companionLocal('key',null);
                                text=r?'Companion отключён':'Ключ удалён из Lampa. Выполните сброс в Companion';
                            }
                            resume();
                            if (Lampa.Noty) Lampa.Noty.show(text);
                        });
                    }
                    function digit(value) {
                        if (value.length===8) return send(value);
                        settingDialog('Код Companion   '+value+'________'.slice(value.length),'1234567890'.split('').map(function (n) {
                            return {title:n};
                        }),function (item) {digit(value+item.title);},function () {
                            if (value) digit(value.slice(0,-1));else resume();
                        });
                    }
                    if (op!=='pair') send('');
                    else if (Lampa.Input && Lampa.Input.edit) Lampa.Input.edit({title:'Код Companion · 8 цифр',value:'',free:true},function (code) {send(String(code||'').trim());});
                    else digit('');
                }
                else if (key === 'layout') openLayoutMenu();
                else if (key === 'quick') openSettings();
                else if (key === 'nativeSettings') Lampa.Controller.toggle('settings');
                else if (key === 'nativeHome') Lampa.Activity.push({ component: 'main', title: 'Lampa', source: Lampa.Storage.field('source'), cinema_native: true, page: 1 });
                else if (key === 'taste') Lampa.Activity.push({component: ID, title:'Рекомендации', cinema_page:'recommendations', page:1});
                else if (key === 'reset') settingDialog('Сбросить настройки Cinema?', [{title:'Отмена'}, {title:'Сбросить', value:true}], function (choice) {
                    if (choice.value) { resetCinema(); leaveLayout(); } else resume();
                }, resume);
                else if (key === 'info') settingDialog('Cinema Glass · ' + VERSION, [
                    {title: page === 'home' ? (loading ? 'Главная загружается…' : 'Загрузка главной · ' + homeDuration + ' мс') : 'Замеры доступны на главной'},
                    {title: page === 'home' ? 'Подборок на экране · ' + rowCount + '   /   Ошибок · ' + failedRows : 'Откройте настройки с главной страницы'},
                    {title: page === 'home' ? 'Кеш · ' + cacheHits + '   /   Запросы общих подборок · ' + catalogueCalls : 'Кеш общих подборок · ' + (setting('lc_cache') ? 'вкл.' : 'выкл.')}
                ].concat(timingLog.slice().reverse().map(function (line) { return {title:line}; }), [{title:'Назад'}]), resume, resume);
            }
            function paint(item, def) {
                var key = def[2], values = def[3], label = '›';
                if (key === 'keyboard_type') label = Lampa.Storage.get(key, 'lampa') === 'integrate' ? 'Системная' : 'Встроенная';
                else if (values) {
                    var value = Lampa.Storage.get(key, defaults[key]);
                    if (values.indexOf(value) < 0) value = defaults[key];
                    label = def[4] ? def[4][values.indexOf(value)] : value + (key === 'lc_finished_percent' ? '%' : ' с');
                } else if (defaults.hasOwnProperty(key)) {
                    var enabled = Lampa.Storage.get(key, defaults[key]) === true;
                    label = enabled ? 'Вкл.' : 'Выкл.';
                    item.toggleClass('is-on', enabled);
                }
                item.find('.lc-dash-value').text(label);
                item.attr('aria-label', def[0] + ' ' + label);
            }
            // Keep a fixed pool of controls. Only their definitions and labels change.
            var pool = [];
            function createOption(index) {
                var item = $('<div class="lc-dash-option selector"><span class="lc-dash-label"></span><strong class="lc-dash-value"></strong></div>');
                item.on('hover:focus', function () {
                    if (!rows[index]) return;
                    inside = true; dashboardRow = index;
                    tip.text(groups[dashboardGroup][1][index][1]); reveal(item, list);
                });
                item.on('hover:enter', function () {
                    if (!rows[index]) return;
                    dashboardRow = index; activate(groups[dashboardGroup][1][index]);
                });
                pool.push(item); list.append(item);
            }
            function draw() {
                var start = measureStart();
                if (!pool.length) groups.forEach(function (group) {
                    while (pool.length < group[1].length) createOption(pool.length);
                });
                tabs.forEach(function (tab, i) { tab.toggleClass('is-current', i === dashboardGroup); });
                var group = groups[dashboardGroup];
                rows = pool.slice(0,group[1].length);
                pane.find('.lc-dash-heading').text(group[0]);
                tip.text('Вправо или OK — открыть раздел');
                pool.forEach(function (item,index) {
                    var def = group[1][index];
                    item.css('display',def ? '' : 'none');
                    if (!def) return;
                    item.removeClass('is-on');
                    item.find('.lc-dash-label').text(def[0]);
                    paint(item,def);
                });
                list[0].scrollTop = 0;
                measureEnd('Настройки',start);
            }
            function reveal(item, box) {
                var y = item[0].offsetTop, el = box[0];
                if (y < el.scrollTop) el.scrollTop = y;
                else if (y + item[0].offsetHeight > el.scrollTop + el.clientHeight) el.scrollTop = y + item[0].offsetHeight - el.clientHeight;
            }
            function move(target) { if (target && !closed) Navigator.focus(target[0]); }
            function back() { if (inside) move(tabs[dashboardGroup]); else close(true); }
            groups.forEach(function (group, index) {
                var tab = $('<div class="lc-dash-tab selector">' + group[0] + '</div>');
                tab.on('hover:focus', function () {
                    inside = false; reveal(tab, menu);
                    if (dashboardGroup !== index) { dashboardGroup = index; dashboardRow = 0; draw(); }
                    else tip.text('Вправо или OK — открыть раздел');
                });
                tab.on('hover:enter', function () {
                    if (index !== dashboardGroup) { dashboardGroup = index; dashboardRow = 0; draw(); }
                    move(rows[dashboardRow]);
                });
                menu.append(tab); tabs.push(tab);
            });
            $('body').append(pane); editorClose = close;
            pane.on('click', function (e) { if (e.target === pane[0]) close(true); });
            Lampa.Controller.add('lc_dashboard', {
                toggle: function () { draw(); Lampa.Controller.collectionSet(pane); Lampa.Controller.collectionFocus(tabs[dashboardGroup], pane); },
                up: function () { move(inside ? rows[dashboardRow - 1] : tabs[dashboardGroup - 1]); },
                down: function () { move(inside ? rows[dashboardRow + 1] : tabs[dashboardGroup + 1]); },
                right: function () { if (!inside) move(rows[dashboardRow]); },
                left: function () { if (inside) move(tabs[dashboardGroup]); },
                back: back
            });
            Lampa.Controller.toggle('lc_dashboard');
        }
        function openSettings() {
            stopTrailer();
            var items = [
                { title: 'Настроить рекомендации', action: 'recommendations' },
                { title: 'Открывать Cinema при запуске: ' + (setting('lc_auto_start') ? 'вкл.' : 'выкл.'), action: 'auto' },
                { title: 'Скрывать верхнюю панель: ' + (setting('lc_hide_header') ? 'вкл.' : 'выкл.'), action: 'header' },
                { title: 'Размытие стекла: ' + (setting('lc_glass_blur') ? 'вкл.' : 'выкл.'), action: 'blur' },
                { title: 'Анимация стекла: ' + (setting('lc_glass_motion') ? 'вкл.' : 'выкл.'), action: 'motion' },
                { title: 'Трейлеры в баннере: ' + (setting('lc_hero_trailers') ? 'вкл.' : 'выкл.'), action: 'trailers' },
                { title: 'Настроить Cinema', action: 'layout' },
                { title: 'О плагине · версия ' + VERSION, action: 'about' },
                { title: 'Настройки Lampa', action: 'settings' },
                { title: 'Обычная Lampa', action: 'native' }
            ];
            Lampa.Select.show({ title: 'Меню Cinema', items: items, onSelect: function (item) {
                Lampa.Controller.toggle('content');
                if (item.action === 'trailers') {
                    Lampa.Storage.set('lc_hero_trailers', !setting('lc_hero_trailers'));
                    openSettings();
                } else if (item.action === 'auto' || item.action === 'header' || item.action === 'blur' || item.action === 'motion') {
                    var key = item.action === 'auto' ? 'lc_auto_start' : item.action === 'header' ? 'lc_hide_header' : item.action === 'motion' ? 'lc_glass_motion' : 'lc_glass_blur';
                    Lampa.Storage.set(key, !setting(key));
                    updateShell(true);
                    openSettings();
                } else if (item.action === 'recommendations') {
                    Lampa.Activity.push({ component: ID, title: 'Рекомендации', cinema_page: 'recommendations', page: 1 });
                } else if (item.action === 'layout') {
                    openLayoutMenu();
                } else if (item.action === 'about') {
                    Lampa.Select.show({ title: 'О плагине Cinema', items: [{ title: 'Версия ' + VERSION }, { title: 'Назад' }], onSelect: function () { Lampa.Controller.toggle('content'); openSettings(); }, onBack: function () { Lampa.Controller.toggle('content'); openSettings(); } });
                } else if (item.action === 'settings') {
                    Lampa.Controller.toggle('settings');
                } else {
                    Lampa.Activity.push({ component: 'main', title: 'Lampa', source: Lampa.Storage.field('source'), cinema_native: true, page: 1 });
                }
            }, onBack: function () { Lampa.Controller.toggle('content'); } });
        }

        function settingDialog(title, items, onSelect, onBack) {
            Lampa.Select.show({ title: title, items: items, onSelect: function (item) { Lampa.Controller.toggle('content'); onSelect(item); }, onBack: function () { Lampa.Controller.toggle('content'); onBack(); } });
        }
        function leaveLayout() {
            if (layoutDirty && ownsActive()) {
                Lampa.Activity.replace({}, false);
            } else openSettings();
        }
        function editList(key, title, source, getId, parent) {
            var editor = $('<div class="lc-editor-layer"><div class="lc-editor-panel"><div class="lc-editor-head"><div class="lc-editor-title">' + safe(title) + '</div><div class="lc-editor-hint">Стрелки меняют порядок, галочка управляет видимостью. Изменения сохраняются сразу.</div></div><div class="lc-editor-scroll"></div></div></div>');
            var editorScroll = new Lampa.Scroll({ mask: false, over: true, nopadding: true, step: 200 });
            var rows = [], selectedRow = 0, selectedControl = 1, closed = false;
            editor.find('.lc-editor-scroll').append(editorScroll.render());
            $('body').append(editor);
            function closeEditor(returnToMenu) {
                if (closed) return;
                closed = true; editorClose = null; editorScroll.destroy(); editor.remove();
                if (returnToMenu && !destroyed && ownsActive()) { Lampa.Controller.toggle('content'); parent(); }
            }
            editorClose = closeEditor;
            function update(id, action) {
                var cfg = layout(), ids = ordered(source, key, getId).map(getId);
                var hidden = Array.isArray(cfg[key + '_hidden']) ? cfg[key + '_hidden'].slice() : [];
                var position = ids.indexOf(id), next = action === 'up' ? position - 1 : position + 1;
                if (action === 'visibility') {
                    if (hidden.indexOf(id) >= 0) hidden.splice(hidden.indexOf(id), 1); else hidden.push(id);
                    cfg[key + '_hidden'] = hidden;
                } else if (position >= 0 && next >= 0 && next < ids.length) {
                    ids[position] = ids[next]; ids[next] = id; cfg[key + '_order'] = ids;
                } else return;
                Lampa.Storage.set('lc_layout', cfg); layoutDirty = true;
                selectedRow = ids.indexOf(id); draw(); Lampa.Controller.toggle('lc_layout_editor');
            }
            function draw() {
                rows = []; editorScroll.clear();
                var list = ordered(source, key, getId);
                list.forEach(function (entry, index) {
                    var id = getId(entry), visible = visibleIn(key, id);
                    var row = $('<div class="lc-editor-row' + (visible ? '' : ' is-hidden') + '"><div class="lc-editor-name">' + safe(entry.title) + '</div></div>');
                    var controls = [];
                    [
                        { action: 'up', label: 'Переместить выше', disabled: index === 0, icon: '<path d="m5 14 7-7 7 7"/>' },
                        { action: 'down', label: 'Переместить ниже', disabled: index === list.length - 1, icon: '<path d="m5 10 7 7 7-7"/>' },
                        { action: 'visibility', label: visible ? 'Скрыть' : 'Показывать', icon: '<rect x="4" y="4" width="16" height="16" rx="3"/>' + (visible ? '<path d="m8 12 3 3 5-6"/>' : '') }
                    ].forEach(function (control, column) {
                        var item = $('<div class="lc-editor-control selector' + (control.disabled ? ' is-disabled' : '') + '" aria-label="' + safe(control.label + ': ' + entry.title) + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + control.icon + '</svg></div>');
                        if (control.disabled) item.attr('aria-disabled', 'true');
                        controls.push(item);
                        item.on('hover:focus', function () { selectedRow = index; selectedControl = column; editorScroll.update(item, true); });
                        item.on('hover:enter', function () { update(id, control.action); });
                        row.append(item);
                    });
                    rows.push(controls); editorScroll.append(row);
                });
            }
            function availableColumn(index, column) {
                if (rows.length === 1) return 2;
                if (index === 0 && column === 0) return 1;
                if (index === rows.length - 1 && column === 1) return 0;
                return column;
            }
            function moveEditor(index, column, step) {
                if (!rows[index]) return;
                if (step) {
                    while (column >= 0 && column <= 2 && availableColumn(index, column) !== column) column += step;
                } else column = availableColumn(index, column);
                if (rows[index][column]) Navigator.focus(rows[index][column][0]);
            }
            draw();
            Lampa.Controller.add('lc_layout_editor', {
                toggle: function () {
                    Lampa.Controller.collectionSet(editor);
                    if (!rows[selectedRow]) return;
                    selectedControl = availableColumn(selectedRow, selectedControl);
                    Lampa.Controller.collectionFocus(rows[selectedRow][selectedControl], editor);
                },
                up: function () { moveEditor(selectedRow - 1, selectedControl); },
                down: function () { moveEditor(selectedRow + 1, selectedControl); },
                left: function () { moveEditor(selectedRow, selectedControl - 1, -1); },
                right: function () { moveEditor(selectedRow, selectedControl + 1, 1); },
                back: function () { closeEditor(true); }
            });
            editor.on('click', function (event) { if (event.target === editor[0]) closeEditor(true); });
            Lampa.Controller.toggle('lc_layout_editor');
        }
        function openLayoutMenu() {
            var cfg = layout();
            var columns = Number(cfg.category_columns) || 6;
            var opacity = Lampa.Storage.get('lc_glass_opacity', 'medium');
            var items = [
                { title: 'Вкладки: порядок и видимость', action: 'tabs' },
                { title: 'Главная: подборки и порядок', action: 'rows' },
                { title: 'Категории: порядок и видимость', action: 'genres' },
                { title: 'Категорий в ряду: ' + columns, action: 'columns' },
                { title: 'Прозрачность: ' + (opacity === 'low' ? 'меньше' : opacity === 'high' ? 'больше' : 'средняя'), action: 'opacity' },
                { title: 'Сбросить настройки Cinema', action: 'reset' }
            ];
            settingDialog('Настроить Cinema', items, function (item) {
                if (item.action === 'tabs') editList('tabs', 'Вкладки', TABS, tabId, openLayoutMenu);
                else if (item.action === 'rows') editList('rows', 'Подборки главной', [{ title: 'Продолжить просмотр', path: '__continue' }].concat(ROWS), rowId, openLayoutMenu);
                else if (item.action === 'genres') editList('genres', 'Категории', GENRES, genreId, openLayoutMenu);
                else if (item.action === 'columns') settingDialog('Категорий в ряду', [3, 4, 5, 6].map(function (value) { return { title: String(value), value: value }; }), function (choice) { var c = layout(); c.category_columns = choice.value; Lampa.Storage.set('lc_layout', c); layoutDirty = true; openLayoutMenu(); }, openLayoutMenu);
                else if (item.action === 'opacity') settingDialog('Прозрачность', [{ title: 'Меньше', value: 'low' }, { title: 'Средняя', value: 'medium' }, { title: 'Больше', value: 'high' }], function (choice) { Lampa.Storage.set('lc_glass_opacity', choice.value); updateShell(true); openLayoutMenu(); }, openLayoutMenu);
                else if (item.action === 'reset') settingDialog('Сбросить настройки Cinema?', [{ title: 'Сбросить', value: true }, { title: 'Отмена', value: false }], function (choice) {
                    if (choice.value) resetCinema();
                    openLayoutMenu();
                }, openLayoutMenu);
            }, leaveLayout);
        }

        function selectOptions(title, items, selected, callback, onBack, multiple) {
            var pending = multiple ? selected.slice() : null;
            var choices = items.map(function (item) { var checked = multiple ? pending.indexOf(item.value) >= 0 : String(item.value) === String(selected); return multiple ? { title: item.title, value: item.value, checkbox: true, checked: checked } : { title: item.title, value: item.value, selected: checked }; });
            if (multiple) choices.push({ title: 'Готово', value: '__done' });
            $('body').addClass('lc-filter-select-open');
            function closeFilter(next) {
                $('body').removeClass('lc-filter-select-open');
                var reduced = !setting('lc_glass_motion') || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
                if (!reduced) $('body').addClass('lc-filter-closing');
                filterCloseTimer = setTimeout(function () { $('body').removeClass('lc-filter-closing'); filterCloseTimer = null; if (!destroyed) { Lampa.Controller.toggle('content'); next(); } }, reduced ? 0 : 200);
            }
            Lampa.Select.show({ title: title, items: choices, onCheck: function (item) { if (!multiple) return; var i = pending.indexOf(item.value); if (item.checked && i < 0) pending.push(item.value); else if (!item.checked && i >= 0) pending.splice(i, 1); }, onSelect: function (item) { if (multiple && item.value !== '__done') return; closeFilter(function () { callback(multiple ? pending.slice() : item.value); }); }, onBack: function () { closeFilter(function () { if (onBack) onBack(); else if (last && last[0]) Navigator.focus(last[0]); }); } });
        }
        function addControls(definitions) {
            var tools = $('<div class="lc-tools' + (definitions.some(function (definition) { return definition.filter; }) ? ' lc-filter-tools' : '') + '"></div>');
            var row = [];
            var rowNumber = navigationRows.length;
            navigationRows.push(row);
            definitions.forEach(function (definition, index) {
                var sortIcon = definition.icon === 'sort' ? '<svg class="lc-filter__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h13M4 11h10M4 16h6M19 11v9m-3-3 3 3 3-3"/></svg>' : '';
                var resetIcon = definition.key === 'reset' ? '<svg class="lc-filter__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 1 0 3-6M4 3v5h5"/></svg>' : '';
                var item = $('<div class="lc-tool selector' + (definition.filter ? ' lc-filter' : '') + (definition.key === 'reset' ? ' lc-filter-reset' : '') + (definition.active ? ' is-active' : '') + '"' + (definition.filter ? ' role="button" aria-haspopup="dialog" aria-label="' + safe(definition.icon === 'sort' ? 'Сортировка' : definition.title) + '"' : definition.key === 'reset' ? ' role="button"' : '') + '>' + sortIcon + resetIcon + (definition.icon === 'sort' && !definition.active ? '' : safe(definition.title)) + (definition.filter && !definition.icon ? '<span class="lc-filter__arrow" aria-hidden="true">⌄</span>' : '') + '</div>');
                var controlIndex = row.length;
                row.push(item);
                item.on('hover:focus', function () { rowIndex = rowNumber; columnIndex = controlIndex; focus(item); });
                item.on('hover:enter', definition.action);
                tools.append(item);
                if (definition.key && definition.key === filterFocus) { last = item; rowIndex = rowNumber; columnIndex = controlIndex; }
            });
            content.append(tools);
        }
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
        function alternateKeys(text) {
            var a = "qwertyuiop[]asdfghjkl;'zxcvbnm,.", b = 'йцукенгшщзхъфывапролджэячсмитьбю';
            if (text.length < 4 || !/^[a-zа-яё\s]+$/i.test(text) || (/[а-яё]/i.test(text) && /[a-z]/i.test(text))) return '';
            var from = /[a-z]/i.test(text) ? a : b, to = from === a ? b : a;
            return text.toLowerCase().split('').map(function (letter) {
                var i = from.indexOf(letter);
                return i < 0 ? letter : to.charAt(i);
            }).join('');
        }
        function showSearch() {
            if (cancelVoice) cancelVoice(true);
            content.empty(); navigationRows = []; last = false;
            searchHistoryRow = -1; searchHistoryClearRow = -1;
            content.append('<div class="lc-page-title">Поиск</div><div class="lc-search-layout"><div class="lc-search-column"><div class="lc-search-head"><div class="lc-search-mic selector" role="button" aria-label="Голосовой ввод"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="2" width="6" height="13" rx="3" fill="currentColor" stroke="none"></rect><path d="M5 11a7 7 0 0 0 14 0M12 18v4"></path></svg></div><div class="lc-search-bar"><input class="lc-search-input" type="text" readonly tabindex="-1" autocomplete="off" placeholder="Фильм или сериал" aria-label="Поисковый запрос"></div></div><div class="lc-search-panel"><div class="lc-search-keyboard"></div><div class="lc-search-history"></div></div></div><div class="lc-search-main"><div class="lc-search-status"></div><div class="lc-search-results"></div></div></div>');
            var input = content.find('.lc-search-input'), keyboard = content.find('.lc-search-keyboard');
            var historyBlock = content.find('.lc-search-history'), status = content.find('.lc-search-status'), results = content.find('.lc-search-results');
            var layouts = [ ['абвгдеё', 'жзийклм', 'нопрсту', 'фхцчшщъ', 'ыьэюя.,'], ['abcdefg', 'hijklmn', 'opqrstu', "vwxyz-'", '.,!?&+#'], ['1234567', '890-/:;', '()&@".,', "?!'+=_%", '*#<>[]/'] ];
            var language = 0, lastLanguage = 0, letterKeys = [], languageKey, resultStart = 0;
            var history = setting('lc_save_search') && Lampa.Storage ? Lampa.Storage.get('lc_search_history', []) : [];
            if (!Array.isArray(history)) history = [];
            history = history.filter(function (entry) { return typeof entry === 'string' && entry.length; }).slice(0, 8);
            function saveHistory(value) {
                value = String(value || '').trim().slice(0, 100);
                if (!value || !Lampa.Storage || !Lampa.Storage.set || !setting('lc_save_search')) return;
                history = history.filter(function (item) { return item.toLowerCase() !== value.toLowerCase(); });
                history.unshift(value); history = history.slice(0, 8);
                try { Lampa.Storage.set('lc_search_history', history); } catch (ignore) { /* Opening results still works if storage is full. */ }
            }
            function refreshFocus() {
                if (!ownsActive() || !Lampa.Controller || !Lampa.Controller.collectionSet) return;
                if (Lampa.Controller.enabled && Lampa.Controller.enabled().name !== 'content') return;
                Lampa.Controller.collectionSet(scroll.render());
                if (last) Lampa.Controller.collectionFocus(last, scroll.render());
            }
            function flashKey(item) {
                item.addClass('lc-key-pressed');
                setTimeout(function () { item.removeClass('lc-key-pressed'); }, 180);
            }
            function addSearchRow(container, definitions, className) {
                var row = [], rowNumber = navigationRows.length;
                navigationRows.push(row);
                var element = $('<div class="' + className + '"></div>');
                definitions.forEach(function (definition, index) {
                    if (definition.newRow) { row = []; rowNumber = navigationRows.length; navigationRows.push(row); searchHistoryClearRow = rowNumber; }
                    var itemRow = rowNumber, itemColumn = row.length;
                    var item = $('<div class="' + definition.className + ' selector"' + (definition.label ? ' aria-label="' + safe(definition.label) + '"' : '') + '>' + (definition.icon || safe(definition.title)) + '</div>');
                    row.push(item);
                    item.on('hover:focus', function () { rowIndex = itemRow; columnIndex = itemColumn; focus(item); });
                    item.on('hover:enter', function () { if (definition.className.indexOf('lc-search-key') >= 0) flashKey(item); definition.action(); });
                    if (definition.init) definition.init(item);
                    element.append(item);
                });
                container.append(element);
            }
            function setQuery(value) {
                query = String(value || '').slice(0, 100);
                if (input.val() !== query) input.val(query);
                searchRun++; cancelBrowse(); clearTimeout(searchTimer);
                if (rowIndex >= resultStart && navigationRows[1] && navigationRows[1][0]) { last = navigationRows[1][0]; rowIndex = 1; columnIndex = 0; }
                var hadResults = navigationRows.length > resultStart;
                if (hadResults) {
                    navigationRows.splice(resultStart);
                    results.empty();
                    refreshFocus();
                }
                if (!query.trim()) { status.text('Введите название фильма или сериала.'); return; }
                status.text('Ищем…');
                var token = searchRun, requested = query.trim(), corrected = false;
                function requestPage(number, previousFocus) {
                    if (destroyed || token !== searchRun) return;
                    try {
                        browseRequest('search/multi', { page: number, query: encodeURIComponent(requested) }, function (data) {
                            if (destroyed || token !== searchRun) return;
                            var cards = (data && data.results || []).filter(function (card) { return card && card.id && (card.media_type === 'movie' || card.media_type === 'tv'); });
                            var person = (data.results || []).filter(function (p) {
                                return p && p.media_type === 'person' && p.name && (p.id || (Array.isArray(p.known_for) && p.known_for.length));
                            })[0];
                            var personFirst = person && (data.results[0] === person || !cards.length);
                            if (personFirst) {
                                var ids = {};
                                cards = (Array.isArray(person.known_for) ? person.known_for : []).concat(cards).filter(function (film) {
                                    if (!film || !film.id || !/^(movie|tv)$/.test(film.media_type)) return false;
                                    var id = recommendationKey(film);
                                    if (ids[id]) return false;
                                    ids[id] = true; return true;
                                });
                            }
                            if (!cards.length && !personFirst && number === 1 && !corrected) {
                                var alternative = alternateKeys(requested);
                                if (alternative && alternative !== requested) {
                                    corrected = true; requested = alternative; requestPage(1); return;
                                }
                            }
                            var label = personFirst ? 'Известные работы · ' + person.name : 'Результаты поиска';
                            status.text(cards.length || personFirst || number > 1 ? (corrected ? 'Другая раскладка · ' + requested : label) : 'Ничего не найдено. Попробуйте другое название.');
                            var tastes = object.cinema_taste && cards.length ? tasteIndex() : null;
                            if (object.cinema_taste) cards.forEach(function (card) { card._lc_reason = tasteMarked(card, tastes) ? '✓ Нравится' : 'Нажмите OK, если нравится'; });
                            if (number === 1 && personFirst && person.id && !object.cinema_taste) {
                                var works = $('<div class="lc-tool selector lc-works">' + safe(person.name) + ' · Фильмография</div>');
                                var worksRow = navigationRows.length;
                                navigationRows.push([works]); results.append(works);
                                works.on('hover:focus', function () { rowIndex = worksRow; columnIndex = 0; focus(works); });
                                works.on('hover:enter', function () { saveHistory(requested); personPage(person); });
                            }
                            var firstNewRow = navigationRows.length;
                            if (cards.length) addGrid(cards, 'movie', results, function () { saveHistory(requested); }, 3, null, object.cinema_taste ? toggleTaste : null, tastes);
                            if (previousFocus && last === previousFocus && navigationRows[firstNewRow] && navigationRows[firstNewRow][0]) last = navigationRows[firstNewRow][0];
                            if (number < Math.min(Number(data && data.total_pages) || 1, 500)) {
                                var more = $('<div class="lc-grid-more"><span class="lc-retry selector">Показать ещё</span></div>');
                                var next = more.find('.lc-retry'), rowNumber = navigationRows.length;
                                navigationRows.push([next]);
                                next.on('hover:focus', function () { rowIndex = rowNumber; columnIndex = 0; focus(next); });
                                next.on('hover:enter', function () { more.remove(); navigationRows.pop(); var previous = navigationRows[navigationRows.length - 1]; last = previous && previous[previous.length - 1]; status.text('Загружаем…'); requestPage(number + 1, last); });
                                results.append(more);
                            }
                            refreshFocus();
                        }, function () { if (!destroyed && token === searchRun) status.text('Не удалось выполнить поиск. Измените запрос, чтобы повторить.'); });
                    } catch (ignore) { if (!destroyed && token === searchRun) status.text('Не удалось выполнить поиск. Проверьте соединение.'); }
                }
                searchTimer = setTimeout(function () { requestPage(1); }, 300);
            }
            function systemVoiceInput() {
                if (!input[0] || !input[0].focus) { status.text('Голосовой ввод недоступен на этом устройстве.'); return; }
                status.text('Включите диктовку на устройстве или выберите микрофон на системной клавиатуре.');
                input.removeAttr('readonly');
                input[0].focus();
            }
            input.on('input', function () { if (!destroyed) setQuery(input.val()); });
            input.on('blur', function () { input.attr('readonly', 'readonly'); });
            function voice() {
                var Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
                if (cancelVoice) return;
                var bridge = window.AndroidJS, nativeVoice = null, version;
                try {
                    if (bridge && bridge.appVersion) version = parseInt(String(bridge.appVersion()).split('-').pop(), 10);
                } catch (ignore) {}
                if (isNaN(version) || version >= 25) {
                    if (bridge && typeof bridge.voiceStart === 'function') nativeVoice = bridge;
                    if (Lampa.Android && typeof Lampa.Android.voiceStart === 'function' && version >= 25) nativeVoice = Lampa.Android;
                }
                var panel = $('<div class="lc-voice" role="dialog" aria-label="Голосовой поиск"><div class="lc-voice__card"><div class="lc-voice__icon"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="12" rx="3"></rect><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3m-3 0h6"></path></svg></div><div class="lc-voice__title">Слушаю…</div><div class="lc-voice__hint">Назовите фильм или сериал</div><div class="lc-voice__actions"><div class="lc-voice__retry selector lc-hidden">Попробовать ещё раз</div><div class="lc-voice__system selector lc-hidden">Системный ввод</div><div class="lc-voice__cancel selector">Отмена</div></div></div></div>');
                var title = panel.find('.lc-voice__title'), hint = panel.find('.lc-voice__hint');
                var retry = panel.find('.lc-voice__retry'), cancel = panel.find('.lc-voice__cancel');
                var system = panel.find('.lc-voice__system'), actionIndex = 2;
                if (nativeVoice) system.text('Микрофон Android');
                function focusAction(index) {
                    actionIndex = failed ? Math.min(2, Math.max(Speech ? 0 : 1, index)) : 2;
                    Navigator.focus([retry, system, cancel][actionIndex][0]);
                }
                var previousCallback, callback, timeout, session, closed = false, failed = false;
                function clearSession() {
                    clearTimeout(timeout);
                    if (callback && window.voiceResult === callback) window.voiceResult = previousCallback;
                    callback = null;
                    if (session) { var old = session; session = null; if (recognition === old) recognition = null; try { old.abort(); } catch (ignore) {} }
                }
                function close(silent) {
                    if (closed) return;
                    closed = true; clearSession(); panel.remove();
                    if (cancelVoice === close) cancelVoice = null;
                    if (!silent && !destroyed && !paused && ownsActive() && (!Lampa.Controller.enabled || Lampa.Controller.enabled().name === 'lc_voice')) Lampa.Controller.toggle('content');
                }
                function error(message) {
                    if (closed || destroyed) return;
                    failed = true; clearSession();
                    panel.removeClass('lc-hidden').addClass('lc-voice--error'); title.text('Не удалось распознать речь'); hint.text(nativeVoice ? message.replace('системный ввод', '«Микрофон Android»') : message);
                    retry.toggleClass('lc-hidden', !Speech); system.removeClass('lc-hidden'); actionIndex = Speech ? 0 : 1;
                    if (Lampa.Controller.enabled && Lampa.Controller.enabled().name === 'lc_voice') { Lampa.Controller.collectionSet(panel, false, true); Lampa.Controller.collectionFocus(Speech ? retry : system, panel, true); }
                }
                function complete(value) {
                    value = String(value || '').trim();
                    if (closed || destroyed || paused || !ownsActive()) return;
                    if (!value) { error('Попробуйте ещё раз и произнесите название отчётливо.'); return; }
                    close(false); setQuery(value);
                }
                function listen(useAndroid) {
                    if (closed) return;
                    if (!Speech && useAndroid !== true) {
                        error(nativeVoice ? 'На этом устройстве голосовой поиск доступен только в отдельном окне Android.' : 'Для диктовки откройте системную клавиатуру.');
                        title.text('Голосовой поиск');
                        return;
                    }
                    failed = false; clearSession(); panel.removeClass('lc-voice--error'); retry.addClass('lc-hidden'); system.addClass('lc-hidden'); actionIndex = 2;
                    title.text('Слушаю…'); hint.text('Назовите фильм или сериал');
                    if (Lampa.Controller.enabled && Lampa.Controller.enabled().name === 'lc_voice') { Lampa.Controller.collectionSet(panel, false, true); Lampa.Controller.collectionFocus(cancel, panel, true); }
                    timeout = setTimeout(function () { error('Не удалось получить ответ от микрофона. Попробуйте ещё раз.'); }, 30000);
                    if (useAndroid === true && nativeVoice) {
                        panel.addClass('lc-hidden');
                        previousCallback = window.voiceResult;
                        var nativeCallback = function (value) { if (window.voiceResult === nativeCallback) complete(value); };
                        callback = nativeCallback;
                        window.voiceResult = callback;
                        try {
                            if (nativeVoice.voiceStart() !== false) return;
                        } catch (ignore) {}
                        error('Не удалось запустить микрофон Android. Проверьте разрешение на микрофон для Lampa.');
                        return;
                    }
                    try {
                        session = new Speech(); recognition = session;
                        var currentSession = session;
                        session.lang = 'ru-RU'; session.interimResults = true; session.maxAlternatives = 1;
                        session.onresult = function (event) {
                            if (closed || session !== currentSession || !event.results) return;
                            var text = '', isFinal = true;
                            for (var i = 0; i < event.results.length; i++) { var result = event.results[i]; if (result && result[0]) { text += (text ? ' ' : '') + result[0].transcript; if (result.isFinal === false) isFinal = false; } }
                            if (text) { title.text(text); if (isFinal) complete(text); }
                        };
                        session.onerror = function (event) {
                            if (session !== currentSession) return;
                            var reason = event && event.error;
                            if (reason === 'not-allowed' || reason === 'service-not-allowed') {
                                error(window.isSecureContext === false ? 'Откройте Lampa по HTTPS или выберите системный ввод.' : 'Разрешите доступ к микрофону в браузере и настройках устройства.');
                            } else if (reason === 'network') error('Сервис распознавания недоступен. Проверьте сеть или выберите системный ввод.');
                            else if (reason === 'audio-capture') error('Микрофон недоступен. Проверьте выбранное устройство ввода.');
                            else error('Не удалось распознать речь. Попробуйте ещё раз.');
                        };
                        session.onend = function () { if (session === currentSession && !failed) error('Не расслышал название. Попробуйте ещё раз.'); };
                        session.start();
                    } catch (ignore) { error('Не удалось запустить микрофон. Попробуйте ещё раз.'); }
                }
                system.on('hover:enter', function () {
                    if (nativeVoice) listen(true);
                    else { close(false); systemVoiceInput(); }
                });
                retry.on('hover:enter', function () { listen(false); }); cancel.on('hover:enter', function () { close(false); });
                content.append(panel); cancelVoice = close;
                Lampa.Controller.add('lc_voice', {
                    toggle: function () { Lampa.Controller.collectionSet(panel, false, true); Lampa.Controller.collectionFocus(failed ? (Speech ? retry : system) : cancel, panel, true); },
                    left: function () { if (failed) focusAction(actionIndex - 1); },
                    right: function () { if (failed) focusAction(actionIndex + 1); },
                    back: function () { close(false); }
                });
                Lampa.Controller.toggle('lc_voice'); listen();
            }
            input.val(query);
            if (keyboardHandler && window.removeEventListener) window.removeEventListener('keydown', keyboardHandler);
            keyboardHandler = function (event) {
                if (destroyed || paused || !ownsActive() || (Lampa.Controller.enabled && Lampa.Controller.enabled().name !== 'content') || event.ctrlKey || event.metaKey || event.altKey || event.isComposing) return;
                var target = event.target, tag = target && target.tagName && target.tagName.toLowerCase();
                if (tag === 'input' || tag === 'textarea' || (target && target.isContentEditable)) return;
                if (event.key === 'Backspace' && event.keyCode !== 4) { setQuery(query.slice(0, -1)); event.preventDefault(); }
                else if (event.key && event.key.length === 1 && event.key !== ' ') { setQuery(query + event.key); event.preventDefault(); }
                else if (event.key === ' ' && event.code === 'Space') { setQuery(query + ' '); event.preventDefault(); }
            };
            if (window.addEventListener) window.addEventListener('keydown', keyboardHandler);
            function updateLanguage(next) {
                language = next;
                if (language !== 2) lastLanguage = language;
                letterKeys.forEach(function (key) { key.item.text(layouts[language][key.row].charAt(key.column).toUpperCase()); });
                if (languageKey) languageKey.text(lastLanguage === 0 ? 'АБВ' : 'ABC');
            }
            var mic = content.find('.lc-search-mic');
            navigationRows.push([mic]);
            mic.on('hover:focus', function () { rowIndex = 0; columnIndex = 0; focus(mic); });
            function pressMic() {
                if (cancelVoice) return;
                flashKey(mic);
                voice();
            }
            mic.on('hover:enter', pressMic);
            mic.on('click', pressMic);
            var sideKeys = [
                { title: '⌫', label: 'Стереть символ', className: 'lc-search-key lc-search-key--side', action: function () { setQuery(query.slice(0, -1)); } },
                { title: '&123', label: 'Цифры и символы', className: 'lc-search-key lc-search-key--side', action: function () { updateLanguage(language === 2 ? lastLanguage : 2); } },
                { title: 'АБВ', label: 'Переключить язык', className: 'lc-search-key lc-search-key--side', init: function (item) { languageKey = item; }, action: function () { updateLanguage(lastLanguage === 0 ? 1 : 0); } }
            ];
            for (var r = 0; r < 5; r++) {
                var definitions = [];
                for (var c = 0; c < 7; c++) (function (row, column) {
                    definitions.push({ title: layouts[0][row].charAt(column).toUpperCase(), className: 'lc-search-key', init: function (item) { letterKeys.push({ item: item, row: row, column: column }); }, action: function () { setQuery(query + layouts[language][row].charAt(column)); } });
                })(r, c);
                if (sideKeys[r]) definitions.push(sideKeys[r]);
                addSearchRow(keyboard, definitions, 'lc-search-keyrow');
            }
            addSearchRow(keyboard, [
                { title: 'Пробел', className: 'lc-search-key lc-search-key--action', action: function () { setQuery(query + ' '); } },
                { title: 'Очистить', className: 'lc-search-key lc-search-key--action', action: function () { setQuery(''); } },
                { title: 'Готово', className: 'lc-search-key lc-search-key--action', action: function () { saveHistory(query); if (navigationRows[resultStart] && navigationRows[resultStart][0]) Navigator.focus(navigationRows[resultStart][0][0]); } }
            ], 'lc-search-keyrow lc-search-keyrow--actions');
            if (history.length) {
                historyBlock.append('<div class="lc-search-history__title">Недавние запросы</div>');
                var historyDefs = history.map(function (entry) { return { title: entry, className: 'lc-history-item', action: function () { setQuery(entry); } }; });
                historyDefs.push({ title: 'Очистить историю', className: 'lc-history-item', newRow: true, action: function () { Lampa.Select.show({ title: 'Очистить историю поиска?', items: [{ title: 'Очистить', value: true }, { title: 'Отмена', value: false }], onSelect: function (choice) { Lampa.Controller.toggle('content'); if (choice.value) { history = []; if (Lampa.Storage) Lampa.Storage.set('lc_search_history', []); showSearch(); if (ownsActive() && self.activity && self.activity.toggle) self.activity.toggle(); } }, onBack: function () { Lampa.Controller.toggle('content'); } }); } });
                searchHistoryRow = navigationRows.length;
                addSearchRow(historyBlock, historyDefs, 'lc-search-history__row');
            }
            resultStart = navigationRows.length; searchResultsStart = resultStart;
            setQuery(query);
            if (self.activity && self.activity.loader) self.activity.loader(false);
        }
        function showPersonal() {
            renderedRevision = externalRevision;
            content.empty(); navigationRows = [];
            content.append('<div class="lc-page-title">Моё</div><div class="lc-subtitle">История и сохранённые фильмы и сериалы</div>');
            addContinue();
            var lists = [{ title: 'История', type: 'history' }, { title: 'Избранное', type: 'book' }, { title: 'Буду смотреть', type: 'wath' }, { title: 'Нравится', type: 'like' }];
            lists.forEach(function (list) {
                try { addRow(list.title, list.type === 'like' ? likedCards() : (Lampa.Favorite && Lampa.Favorite.get ? Lampa.Favorite.get({ type: list.type }) || [] : []), 'movie', { personal: list.type }); } catch (ignore) {}
            });
            if (!navigationRows.length) content.append('<div class="lc-message">Здесь появятся фильмы и сериалы, которые вы смотрите или сохраняете.</div>');
            if (self.activity && self.activity.toggle && ownsActive()) self.activity.toggle();
        }
        // A single continuous grid preserves row geometry and the selected node on return.
        var libraryGrid, libraryCards = [], libraryItems = [], libraryLikes, libraryWidth, libraryProfile;
        var libraryObserver, libraryFrame = 0, libraryMore;
        function stopLibrary() {
            cancelFrame(libraryFrame); libraryFrame = 0;
            if (libraryObserver) libraryObserver.disconnect();
            libraryObserver = null;
        }
        function queueLibrary() {
            if (paused || destroyed || libraryFrame || libraryItems.length >= libraryCards.length) return;
            if (!window.requestAnimationFrame || !window.cancelAnimationFrame) return extendLibrary();
            libraryFrame = requestFrame(function () {
                libraryFrame = 0;
                if (!paused && !destroyed && ownsActive()) extendLibrary();
            });
        }
        function libraryItem(entry) {
            var item = gridCard(entry.card,'movie',libraryLikes);
            entry.item = item;
            item.on('hover:focus',function () {
                rowIndex = Math.floor(entry.index/libraryWidth);
                columnIndex = entry.index % libraryWidth;
                focus(item);
                if (entry.index >= libraryItems.length-2*libraryWidth) queueLibrary();
            });
            item.on('hover:enter',function () {openSelection(entry.card,'movie');});
            function quick() {quickMenu(entry.card,'movie',null,item);}
            item.on('hover:long',quick);
            item.on('contextmenu',function (e) {e.preventDefault(); quick();});
        }
        function extendLibrary() {
            var size = libraryItems.length;
            if (size >= libraryCards.length) return;
            var selected = last;
            renderLibrary(Math.min(libraryCards.length,size+30),true);
            if (selected && libraryMore && selected === libraryMore) {
                last = libraryItems[size].item;
                rowIndex = Math.floor(size/libraryWidth); columnIndex = size % libraryWidth;
            }
            if (started && ownsActive()) {
                Lampa.Controller.collectionSet(scroll.render());
                if (last !== selected) Lampa.Controller.collectionFocus(last,scroll.render());
            }
        }
        function renderLibrary(limit,append) {
            var start = measureStart(), old = libraryItems, byKey = {}, next = append ? old : [], changed = old.length !== limit;
            var from = append ? old.length : 0;
            var i, entry, card, key, stamp, previous = last, chosen = -1;
            for (i=0;!append && i<old.length;i++) {
                byKey[old[i].key] = old[i];
                if (old[i].item === previous) chosen = i;
            }
            for (i=from;i<limit;i++) {
                card = libraryCards[i];
                key = (card.source || 'tmdb') + ':' + recommendationKey(card);
                stamp = JSON.stringify([card.title,card.name,card.poster_path,card.poster,card.img,card.release_date,card.first_air_date,card.vote_average,card.vote_count,card._lc_reason,tasteMarked(card,libraryLikes)]);
                entry = byKey[key];
                delete byKey[key];
                if (!entry || entry.stamp !== stamp) {
                    var replace = entry;
                    entry = {key:key,stamp:stamp,card:card};
                    libraryItem(entry);
                    if (replace && replace.item === previous) last = entry.item;
                }
                entry.card = card; entry.index = i;
                if (entry !== old[i]) changed = true;
                next.push(entry);
            }
            if (chosen >= 0 && !next.some(function (e) {return e.item === last;})) last = next.length ? next[Math.min(chosen,next.length-1)].item : false;
            if (changed) {
                var node = libraryGrid[0], fragment, cursor;
                if (node.insertBefore && document.createDocumentFragment) {
                    if (append || !old.length) {
                        fragment = document.createDocumentFragment();
                        for (i=from;i<limit;i++) fragment.appendChild(next[i].item[0]);
                        node.appendChild(fragment);
                    } else {
                        // Only remove obsolete cards. Moving an existing node keeps its handlers.
                        old.forEach(function (e) {if (next[e.index] !== e) e.item.remove();});
                        cursor = node.firstChild;
                        next.forEach(function (e) {
                            if (cursor === e.item[0]) cursor = cursor.nextSibling;
                            else node.insertBefore(e.item[0],cursor);
                        });
                    }
                } else {
                    if (!append) {
                        next.forEach(function (e) {if (e.item.detach) e.item.detach();});
                        libraryGrid.empty();
                    }
                    for (i=from;i<limit;i++) libraryGrid.append(next[i].item);
                }
            }
            libraryItems = next;
            if (!next.length && chosen >= 0) {rowIndex = -1; columnIndex = 0; visualFocus = null;}
            if (!append) navigationRows = [];
            next.slice(from).forEach(function (e,n) {
                var j = from+n;
                if (!(j%libraryWidth)) navigationRows.push([]);
                navigationRows[navigationRows.length-1].push(e.item);
                if (e.item === last) {rowIndex = navigationRows.length-1; columnIndex = j%libraryWidth;}
            });
            if (libraryObserver) libraryObserver.disconnect();
            if (limit < libraryCards.length) {
                if (libraryObserver) libraryObserver.observe(next[limit-libraryWidth].item[0]);
                else if (!tvScreen) {
                    libraryMore.css('display','');
                    navigationRows.push([libraryMore]);
                }
            } else if (libraryMore) {
                libraryMore.css('display','none');
                if (last === libraryMore && !append) last = next.length ? next[next.length-1].item : false;
            }
            measureEnd('Список',start);
        }
        function showPersonalList() {
            var profile = watchKey(), reset = !libraryGrid || profile !== libraryProfile;
            stopLibrary();
            if (reset) {
                libraryProfile = profile; libraryItems = []; visualFocus = null; last = false; rowIndex = -1; columnIndex = 0;
                content.empty();
                content.append('<div class="lc-page-title">' + safe(object.title || 'Моё') + '</div>');
                libraryGrid = $('<div class="lc-grid"></div>');
                content.append(libraryGrid);
                libraryMore = $('<div class="lc-retry selector">Показать ещё</div>');
                libraryMore.on('hover:focus',function () {rowIndex=navigationRows.length-1;columnIndex=0;focus(libraryMore);});
                libraryMore.on('hover:enter',extendLibrary);
                content.append(libraryMore);
                content.append('<div class="lc-message">Этот список пока пуст.</div>');
            }
            libraryMore.css('display','none');
            var cards = [];
            try { cards = object.cinema_list === 'like' ? likedCards() : (Lampa.Favorite && Lampa.Favorite.get ? Lampa.Favorite.get({ type: object.cinema_list }) || [] : []); } catch (ignore) {}
            libraryCards = (Array.isArray(cards) ? cards : []).filter(function (c) {return c && c.id && (c.title || c.name) && c.media_type !== 'person';});
            content.find('.lc-message').css('display',libraryCards.length ? 'none' : '');
            libraryLikes = tasteIndex();
            var width = window.innerWidth;
            libraryWidth = width && width <= 600 ? 2 : width && width <= 800 ? 3 : 5;
            libraryGrid.css('grid-template-columns','repeat('+libraryWidth+',minmax(0,1fr))');
            if (window.IntersectionObserver) {
                try {
                    libraryObserver = new window.IntersectionObserver(function (entries) {
                        entries.forEach(function (e) {if (e.isIntersecting && libraryItems.length >= libraryWidth && e.target === libraryItems[libraryItems.length-libraryWidth].item[0]) queueLibrary();});
                    });
                } catch (ignore) {libraryObserver = null;}
            }
            var limit = Math.max(30,Math.ceil(libraryItems.length/30)*30);
            libraryItems.some(function (e) {
                if (e.item !== last) return false;
                libraryCards.some(function (c,i) {
                    if ((c.source || 'tmdb') + ':' + recommendationKey(c) !== e.key) return false;
                    limit = Math.max(limit,Math.ceil((i+1)/30)*30); return true;
                });
                return true;
            });
            renderLibrary(Math.min(limit,libraryCards.length));
            if (self.activity && self.activity.loader) self.activity.loader(false);
        }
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

        function focusNavigation(target) {
            if (page === 'home' && homeNavigationDirty) {
                Lampa.Controller.collectionSet(scroll.render());
                homeNavigationDirty = false;
            }
            var start = measureStart();
            Navigator.focus(target);
            measureEnd('Фокус',start);
        }
        var wheelAt = 0;
        if (page === 'home' && html[0].addEventListener) html[0].addEventListener('wheel', function (e) {
            if (!wideHome() || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY) || e.ctrlKey || paused || destroyed || !ownsActive() || Lampa.Controller.enabled().name !== 'content') return;
            e.preventDefault(); e.stopPropagation();
            var now = Date.now(), gap = now - wheelAt;
            wheelAt = now;
            if (gap > 140) moveRow(e.deltaY > 0 ? 1 : -1);
        }, false);
        function moveRow(direction) {
            inputStarted();
            if (rowIndex === -2) {
                if (direction > 0 && page === 'home') focusNavigation(button[0]);
                else if (direction > 0 && navigationRows.length) focusNavigation(navigationRows[0][0][0]);
                else if (!document.body.classList.contains('lc-shell-active')) Lampa.Controller.toggle('head');
                return;
            }
            if (page === 'search' && direction < 0 && rowIndex === searchResultsStart && navigationRows[1] && navigationRows[1][0]) { focusNavigation(navigationRows[1][0][0]); return; }
            var nextRow = rowIndex + direction;
            if (nextRow < 0) {
                if (rowIndex >= 0 && page === 'home') focusNavigation(button[0]);
                else if (navItems.length) focusNavigation(navItems[navIndex][0]);
                return;
            }
            if (page === 'personal_list' && nextRow >= navigationRows.length && libraryItems.length < libraryCards.length) {
                cancelFrame(libraryFrame); libraryFrame = 0;
                extendLibrary();
            }
            if (nextRow >= navigationRows.length) {
                var retry = html.find('.lc-retry');
                if (retry.length) focusNavigation(retry[0]);
                return;
            }
            var nextColumn = page === 'home' ? 0 : Math.min(columnIndex, navigationRows[nextRow].length - 1);
            focusNavigation(navigationRows[nextRow][nextColumn][0]);
        }

        function moveColumn(direction) {
            inputStarted();
            if (rowIndex === -2) {
                var nextNav = navIndex + direction;
                if (nextNav >= 0 && nextNav < navItems.length) {
                    focusNavigation(navItems[nextNav][0]);
                }
                return;
            }
            if (rowIndex === -1) {
                var target = heroIndex + direction;
                if (heroKeys[target]) focusNavigation(heroKeys[target][0]);
                else if (featured.length > 1) {
                    focusNavigation(button[0]);
                    showFeatured(featuredIndex + direction, direction);
                }
                return;
            }
            if (!navigationRows[rowIndex]) {
                return;
            }
            var nextColumn = columnIndex + direction;
            if (page === 'search' && direction > 0 && rowIndex === searchHistoryRow && nextColumn >= navigationRows[rowIndex].length && navigationRows[searchHistoryClearRow]) focusNavigation(navigationRows[searchHistoryClearRow][0][0]);
            else if (page === 'search' && direction < 0 && rowIndex === searchHistoryClearRow && navigationRows[searchHistoryRow] && navigationRows[searchHistoryRow].length) focusNavigation(navigationRows[searchHistoryRow][navigationRows[searchHistoryRow].length - 1][0]);
            else if (page === 'search' && direction > 0 && rowIndex < searchResultsStart && nextColumn >= navigationRows[rowIndex].length && navigationRows[searchResultsStart] && navigationRows[searchResultsStart].length) focusNavigation(navigationRows[searchResultsStart][0][0]);
            else if (page === 'search' && direction < 0 && rowIndex >= searchResultsStart && nextColumn < 0 && navigationRows[1] && navigationRows[1].length) focusNavigation(navigationRows[1][0][0]);
            else if (nextColumn >= 0 && nextColumn < navigationRows[rowIndex].length) focusNavigation(navigationRows[rowIndex][nextColumn][0]);
        }

        var renderedRevision = externalRevision, progressTimer;
        function queueProgressRefresh() {
            if (destroyed || paused || renderedRevision === externalRevision) return;
            clearTimeout(progressTimer);
            progressTimer = setTimeout(function () {
                if (destroyed || paused || !ownsActive() || renderedRevision === externalRevision) return;
                var ctl = Lampa.Controller.enabled && Lampa.Controller.enabled();
                if (ctl && ctl.name !== 'content') return;
                if (refreshContinue()) return;
                renderedRevision = externalRevision;
                if (page === 'home') { personalizedFeatured = false; loading = false; load(); }
                else { last = false; rowIndex = -1; columnIndex = 0; showPersonal(); }
            }, 180);
        }
        this.create = function () {
            startMeter();
            scroll.minus();
            scroll.append(html);
            if (page === 'home') { load(); }
            else if (page === 'guide') showGuide();
            else if (page === 'person') showFilmography();
            else if (page === 'categories') { showCategories(); if (self.activity && self.activity.loader) self.activity.loader(false); }
            else if (page === 'recommendations') showTaste();
            else if (page === 'search') showSearch();
            else if (page === 'favorite') { showPersonal(); if (self.activity && self.activity.loader) self.activity.loader(false); }
            else if (page === 'personal_list') showPersonalList();
            else showBrowse(true);
            return self.render();
        };
        function restartCarousel() {
            if (featuredTimer) clearInterval(featuredTimer);
            featuredTimer = null;
            if (page !== 'home' || paused || destroyed) return;
            var seconds = cinemaNumber('lc_rotation', 8, [0, 8, 12, 20]);
            if (seconds) featuredTimer = setInterval(function () {
                if (!destroyed && !paused && !editorClose && ownsActive() && rowIndex === -1 && heroIndex === 0 &&
                    !previewLive && featured.length > 1 && !document.hidden) showFeatured(featuredIndex + 1, 1);
            }, seconds * 1000);
        }
        this.start = function () {
            if (Lampa.Activity.active && !ownsActive()) return;
            visibleFocusPending = true;
            if (page === 'home' || page === 'favorite') onExternalProgress = queueProgressRefresh;
            var wasPaused = paused;
            paused = false;
            startMeter();
            var resumeStart = measureStart();
            var revision = Lampa.Storage ? Lampa.Storage.get('lc_taste_revision', 0) : 0;
            if (revision !== tasteRevision || (started && wasPaused && page !== 'home' && page !== 'favorite' && page !== 'personal_list')) {
                tasteRevision = revision;
                if (page === 'home') { personalizedFeatured = false; loading = false; load(); }
                else if (page === 'guide' && guideData) drawGuide();
                else if (page === 'recommendations') showTaste();
                else if (page === 'favorite') showPersonal();
                else if (page === 'personal_list') showPersonalList();
                else {
                    var markedKeys = {};
                    likedCards().forEach(function (card) { if (card && card.id) markedKeys[recommendationKey(card)] = true; });
                    html.find('.lc-taste-badge').each(function () { var badge = $(this), marked = !!markedKeys[badge.attr('data-taste-key')]; badge.toggleClass('is-selected', marked).attr('aria-label', marked ? 'Нравится' : 'Не отмечено как понравившееся'); });
                }
            } else if (started && wasPaused && page === 'home') {
                var currentSnapshot = homeSnapshot();
                var stale = !homePauseSnapshot || !currentSnapshot || homePauseSnapshot.catalog !== currentSnapshot.catalog ||
                    failedRows || (!loading && (!homeLoadedAt || Date.now() - homeLoadedAt > 300000));
                if (stale || ((renderedRevision !== externalRevision || homePauseSnapshot.progress !== currentSnapshot.progress) && !refreshContinue())) {
                    personalizedFeatured = false; loading = false; load();
                }
                homePauseSnapshot = null;
            }
            else if (started && wasPaused && page === 'favorite') showPersonal();
            else if (started && wasPaused && page === 'personal_list') showPersonalList();
            if (page === 'home' && loading && wasPaused) showHomeWait();
            started = true;
            if (wasPaused) measureEnd('Возврат',resumeStart);
            pumpPosters();
            queueWindow();
            if (Lampa.Storage && Lampa.Storage.get) html.toggleClass('lc-light', setting('lc_glass_blur') && Lampa.Storage.get('lc_adaptive_light', false) === true);
            if (!featuredTimer) restartCarousel();
            Lampa.Controller.add('content', {
                toggle: function () { if (onExternalProgress === queueProgressRefresh) queueProgressRefresh(); Lampa.Controller.collectionSet(scroll.render()); homeNavigationDirty = false; Lampa.Controller.collectionFocus(last || (object.cinema_nav_focus ? navItems[navIndex] : (page === 'home' ? button : navItems[navIndex])), scroll.render()); },
                up: function () { moveRow(-1); },
                down: function () { moveRow(1); },
                left: function () { moveColumn(-1); },
                right: function () { moveColumn(1); },
                back: function () { Lampa.Activity.backward(); }
            });
            Lampa.Controller.toggle('content');
        };
        this.onVisible = function () {
            if (!visibleFocusPending || destroyed || paused || !ownsActive()) return;
            var activeController = Lampa.Controller.enabled && Lampa.Controller.enabled();
            if (activeController && activeController.name !== 'content') return;
            visibleFocusPending = false;
            Lampa.Controller.collectionSet(scroll.render());
            homeNavigationDirty = false;
            Lampa.Controller.collectionFocus(last || (object.cinema_nav_focus ? navItems[navIndex] : (page === 'home' ? button : navItems[navIndex])), scroll.render());
        };
        this.back = function () { Lampa.Activity.backward(); };
        this.pause = function () { stopLibrary(); stopPerformance(); clearTimeout(progressTimer); warmImage = null; cancelCardPreview(); alignedStrip = null; clearTimeout(warmTimer); hideHomeWait(); stopTrailer(); resumeRun++; if (!paused && page === 'home') homePauseSnapshot = homeSnapshot(); paused = true; if (featuredTimer) { clearInterval(featuredTimer); featuredTimer = null; } if (cancelVoice) cancelVoice(true); else if (recognition) { try { recognition.abort(); } catch (ignore) {} recognition = null; } };
        this.stop = function () {};
        this.render = function () { return scroll.render(); };
        this.destroy = function () {
            stopLibrary();
            libraryCards = []; libraryItems = [];
            stopPerformance();
            clearTimeout(episodeRefreshTimer); episodeRefreshTimer = null;
            clearPosters();
            if (tvScreen && page === 'home' && window.removeEventListener) window.removeEventListener('resize',invalidateGeometry);
            stopPosterObserver(); cancelCardPreview(); clearTimeout(warmTimer); warmImage = null; cancelBrowse(); hideHomeWait(); clearTimeout(progressTimer); if (onExternalProgress === queueProgressRefresh) onExternalProgress = null; stopTrailer(); resumeRun++; destroyed = true; runId++; searchRun++; recommendRun++; backdropRun++; clearTimeout(backdropTimer); clearTimeout(searchTimer); clearTimeout(filterCloseTimer); $('body').removeClass('lc-filter-select-open lc-filter-closing'); if (featuredTimer) clearInterval(featuredTimer); if (keyboardHandler && window.removeEventListener) window.removeEventListener('keydown', keyboardHandler); if (cancelVoice) cancelVoice(true); else if (recognition) { try { recognition.abort(); } catch (ignore) {} recognition = null; } if (editorClose) editorClose(false); scroll.destroy(); html.remove(); };
    }

    function addMenu() {
        var list = $('.menu .menu__list').eq(0);
        if (!list.length || list.find('[data-action="lampa_cinema"]').length) return;
        var item = $('<li class="menu__item selector lampa-cinema-menu" data-action="lampa_cinema"><div class="menu__ico">' + ICON + '</div><div class="menu__text">Lampa Cinema</div></li>');
        item.on('hover:enter', function () { Lampa.Activity.push({ url: '', title: 'Lampa Cinema', component: ID, page: 1 }); });
        list.append(item);
    }

    function inCinemaContext(event) {
        var stack = Lampa.Activity && Lampa.Activity.all ? Lampa.Activity.all() : [];
        var i;
        for (i = stack.length - 1; i >= 0; i--) {
            if (!stack[i]) continue;
            if (stack[i].cinema_native) return false;
            if (stack[i].component === ID || stack[i].cinema_origin) return true;
        }
        return !!(event && (event.component === ID || (event.object && event.object.cinema_origin)));
    }

    function tvDetailLayout() {
        var platform = Lampa.Platform;
        if (!platform) return false;
        try {
            return !!((platform.tv && platform.tv()) || (platform.is && platform.is('android') && platform.screen && platform.screen('tv')));
        } catch (ignore) { return false; }
    }

    function allowCinemaCardLookup() {
        if (!Lampa.Api || typeof Lampa.Api.full !== 'function') return;
        var original = Lampa.Api.full;
        if (original.lcCardLookup) return;
        function lookup(params) {
            var settings = window.lampa_settings, entries = settings && settings.dcma;
            if (!params || params.id == null || !Array.isArray(entries) || !entries.length ||
                (params.method !== 'tv' && params.method !== 'movie')) return original.apply(this, arguments);
            // Native related cards may omit cinema_origin. Respect explicit exits from Cinema.
            if (params.cinema_native || (!params.cinema_origin && !inCinemaContext())) return original.apply(this, arguments);
            var filtered = entries.filter(function (entry) {
                return !entry || String(entry.id) !== String(params.id) || entry.cat !== params.method;
            });
            if (filtered.length === entries.length) return original.apply(this, arguments);
            var descriptor = Object.getOwnPropertyDescriptor(settings, 'dcma');
            if (!descriptor || !descriptor.writable) return original.apply(this, arguments);
            try {
                settings.dcma = filtered;
                return original.apply(this, arguments);
            } finally {
                if (settings.dcma === filtered) settings.dcma = entries;
            }
        }
        lookup.lcCardLookup = true;
        Lampa.Api.full = lookup;
    }

    function allowLgbtCards() {
        var settings = window.lampa_settings;
        if (!settings || typeof settings !== 'object') return;
        var descriptor = Object.getOwnPropertyDescriptor(settings, 'lgbt');
        if (descriptor && descriptor.configurable === false) return;
        try {
            Object.defineProperty(settings, 'lgbt', {
                configurable: true,
                enumerable: true,
                get: function () { return undefined; },
                set: function () {}
            });
        } catch (ignore) {}
    }

    function init() {
        if (started || window.lampaCinemaStarted) return;
        started = true;
        window.lampaCinemaStarted = true;
        allowCinemaCardLookup();
        allowLgbtCards();
        try { setupCreditsTracking(); } catch (ignore) {}
        try { installCinemaSearch(); } catch (ignore) {}
        setupCinemaPlayer();
        migrateLikes();
        setTimeout(migrateLikes, 2500);
        setTimeout(migrateLikes, 10000);
        if (Lampa.Storage && Lampa.Storage.set && !Lampa.Storage.get('lc_tabs_search_migrated', false)) {
            var oldLayout = layout();
            if (Array.isArray(oldLayout.tabs_order)) {
                oldLayout.tabs_order = ['home', 'search', 'categories'].concat(oldLayout.tabs_order.filter(function (id) { return ['home', 'search', 'categories'].indexOf(id) < 0; }));
                Lampa.Storage.set('lc_layout', oldLayout);
            }
            Lampa.Storage.set('lc_tabs_search_migrated', true);
        }
        styles();
        Lampa.Component.add(ID, Cinema);
        if (Lampa.Manifest) Lampa.Manifest.plugins = { type: 'other', version: VERSION, name: 'Lampa Cinema', description: 'Каталог фильмов и сериалов', component: ID };
        var previousController = 'content';
        if (Lampa.Controller.listener && Lampa.Controller.listener.follow) Lampa.Controller.listener.follow('toggle', function (event) {
            if (event.name === 'menu' && document.body.classList.contains('lc-theme-active')) {
                Lampa.Controller.toggle(['full_start', 'full_descr', 'content'].indexOf(previousController) >= 0 ? previousController : 'content');
            } else if (event.name === 'head' && document.body.classList.contains('lc-headless')) {
                Lampa.Controller.toggle(['full_start', 'full_descr', 'content'].indexOf(previousController) >= 0 ? previousController : 'content');
            } else if (event.name !== 'head') previousController = event.name;
        });
        var launchPending = !window.start_deep_link && !(window.lampa_settings && window.lampa_settings.iptv) && Lampa.Storage && Lampa.Storage.get('lc_auto_start', true) !== false;
        var directStart = null;
        // Activity.init() schedules its initial page after app readiness. If we
        // are ready first, let Lampa start Cinema directly using its startup route.
        if (launchPending && Lampa.Activity.active && !Lampa.Activity.active()) {
            directStart = { component: ID, title: 'Lampa Cinema', page: 1 };
            window.start_deep_link = directStart;
        }
        function launchCinema() {
            if (!launchPending || !Lampa.Activity.active || !Lampa.Activity.active()) return;
            if (window.start_deep_link && window.start_deep_link !== directStart) { launchPending = false; return; }
            launchPending = false;
            var initial = Lampa.Activity.active();
            if (initial.component === ID) return;
            setTimeout(function () {
                if (Lampa.Activity.active() !== initial) return;
                // Lampa's replace destroys the old slide without stopping it. A late
                // response can otherwise call its toggle() and take over the remote.
                if (initial.activity && initial.activity.pause) initial.activity.pause();
                Lampa.Activity.replace({ component: ID, title: 'Lampa Cinema', page: 1 }, true);
            }, 0);
        }
        Lampa.Listener.follow('full', function (event) {
            if (event && event.type === 'build' && inCinemaContext(event)) {
                if (event.name === 'description') decorateDetailDescription(event);
                decorateDetailCards(event); if (event.link && event.link._lcRefreshDetailRows) event.link._lcRefreshDetailRows(); return;
            }
            if (!event || event.type !== 'complite' || !inCinemaContext(event) || !event.body || !event.data || !event.data.movie) return;
            decorateDetail(event);
            enableDetailReactions(event);
            var movie = event.data.movie, object = event.object || {}, source = object.source || movie.source || 'tmdb';
            if (!/^\d+$/.test(String(movie.id || '')) || (source !== 'tmdb' && source !== 'cub') || !(movie.title || movie.name)) return;
            var buttons = event.body.find('.full-start-new__buttons');
            if (!buttons.length || buttons.find('.lc-taste-button').length) return;
            var card = { id: movie.id, title: movie.title, name: movie.name, media_type: object.method === 'tv' ? 'tv' : kind(movie, 'movie'), poster_path: movie.poster_path, backdrop_path: movie.backdrop_path };
            var button = $('<div class="full-start__button selector lc-taste-button" role="button"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 20.2 4.4 13C.3 9.1 2.8 3.8 7.1 3.8c2.1 0 3.7 1.1 4.9 2.7 1.2-1.6 2.8-2.7 4.9-2.7 4.3 0 6.8 5.3 2.7 9.2Z"/></svg><span></span></div>');
            var marked = tasteMarked(card);
            function renderState() {
                button.toggleClass('is-selected', marked).attr('aria-pressed', marked ? 'true' : 'false').attr('aria-label', marked ? 'В моих вкусах' : 'Добавить во вкусы');
                button.find('span').text(marked ? 'В моих вкусах' : 'Добавить во вкусы');
            }
            button.on('hover:focus', function () { if (event.link && event.link.items && event.link.items[0]) event.link.items[0].last = button[0]; });
            button.on('hover:enter', function () { marked = updateTaste(card, marked); renderState(); });
            renderState(); var play = buttons.find('.button--play'); if (play.length) play.after(button); else buttons.prepend(button);
        });
        Lampa.Listener.follow('activity', function (event) {
            if (event.type !== 'start') return;
            if (directStart && event.object === directStart && window.start_deep_link === directStart) {
                window.start_deep_link = null;
                directStart = null;
            }
            var cinema = event.component === ID;
            var themed = inCinemaContext(event);
            var detail = event.component === 'full' && themed;
            var torrent = event.component === 'torrents' && themed;
            var hidden = Lampa.Storage.get('lc_hide_header', true) !== false;
            var opacity = Lampa.Storage.get('lc_glass_opacity', 'medium');
            $('body').toggleClass('lc-shell-active', cinema && hidden).toggleClass('lc-headless', themed && hidden).toggleClass('lc-detail-active', !!detail).toggleClass('lc-detail-tv', !!detail && tvDetailLayout()).toggleClass('lc-detail-headless', !!detail && hidden).toggleClass('lc-torrent-active', !!torrent).toggleClass('lc-theme-active', themed).toggleClass('lc-reduce-blur', themed && Lampa.Storage.get('lc_glass_blur', true) === false).toggleClass('lc-motion-off', themed && Lampa.Storage.get('lc_glass_motion', true) === false).toggleClass('lc-glass-low', themed && opacity === 'low').toggleClass('lc-glass-high', themed && opacity === 'high');
            try { setupSourceScreen(torrent ? event.object : null); } catch (ignore) {}
            if (Lampa.Layer && Lampa.Layer.update) Lampa.Layer.update();
            var component = cinema && event.object && event.object.activity && event.object.activity.component;
            if (component && component.onVisible) component.onVisible();
            launchCinema();
        });
        addMenu();
        setTimeout(addMenu, 900);
        setTimeout(addMenu, 2500);
        setTimeout(addMenu, 5500);
        launchCinema();
        if (window.console && console.log) console.log('[Lampa Cinema] ' + VERSION + ' ready');
    }

    function boot() {
        attempts++;
        if (!window.Lampa || !Lampa.Listener || !Lampa.Component) {
            if (attempts < 240) setTimeout(boot, 250);
            return;
        }
        if (window.appready) init();
        else Lampa.Listener.follow('app', function (event) { if (event.type === 'ready') init(); });
    }
    boot();
})();
