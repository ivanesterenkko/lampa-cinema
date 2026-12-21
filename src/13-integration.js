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
