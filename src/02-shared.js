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
