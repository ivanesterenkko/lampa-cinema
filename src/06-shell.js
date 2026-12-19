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

