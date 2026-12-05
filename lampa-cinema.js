(function () {
    'use strict';

    var ID = 'lampa_cinema_home';
    var started = false;
    var attempts = 0;
    var ROWS = [
        { title: 'Популярные фильмы', path: 'movie/popular', type: 'movie', wide: true },
        { title: 'Новинки кино', path: 'movie/now_playing', type: 'movie' },
        { title: 'Популярные сериалы', path: 'tv/popular', type: 'tv', wide: true },
        { title: 'Высоко оценённые фильмы', path: 'movie/top_rated', type: 'movie' },
        { title: 'Для всей семьи', path: 'discover/movie?with_genres=10751', type: 'movie', wide: true }
    ];
    var ICON = '<svg viewBox="0 0 64 64"><rect x="6" y="12" width="52" height="40" rx="9" fill="none" stroke="currentColor" stroke-width="4"/><path d="M25 23l17 9-17 9V23z" fill="currentColor"/></svg>';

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

    function openCard(card, type) {
        if (!card || !card.id) return;
        Lampa.Activity.push({ component: 'full', id: card.id, method: kind(card, type), source: card.source || 'tmdb', card: card });
    }

    function openCollection(row) {
        Lampa.Activity.push({ url: row.path, title: row.title, component: 'category_full', source: 'tmdb', card_type: true, page: 1 });
    }

    function styles() {
        if (document.getElementById('lampa-cinema-styles')) return;
        var css = '' +
            '.lampa-cinema-menu .menu__ico svg{width:1.55em;height:1.55em}' +
            '.lc{color:#fff;background:#090a0d;min-height:100%;padding-bottom:4em;overflow:hidden}' +
            '.lc *{box-sizing:border-box}.lc-nav{position:relative;z-index:3;display:flex;align-items:center;gap:.45em;padding:1.15em 3.2em .5em;background:#090a0d}.lc-brand{font-weight:750;letter-spacing:-.03em;font-size:1.28em;margin-right:2.1em}.lc-nav__item{padding:.62em 1em;color:rgba(255,255,255,.7);font-weight:650;border-radius:.6em}.lc-nav__item.focus{background:#fff;color:#111}.lc-nav__item.is-current:not(.focus){color:#fff;background:rgba(255,255,255,.12)}' +
            '.lc-hero{height:28em;position:relative;background:#161a22;overflow:hidden}' +
            '.lc-hero__image{position:absolute;top:0;right:0;bottom:0;left:0;background-size:cover;background-position:center 25%;opacity:.85;transition:opacity .25s ease}' +
            '.lc-hero__shade{position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(90deg,rgba(8,9,13,.97) 0%,rgba(8,9,13,.79) 35%,rgba(8,9,13,.10) 78%),linear-gradient(0deg,#090a0d 0%,transparent 42%)}' +
            '.lc-hero__content{position:absolute;left:3.2em;bottom:2.6em;width:51%;max-width:45em}' +
            '.lc-eyebrow{font-size:.77em;font-weight:700;letter-spacing:.23em;color:rgba(255,255,255,.7);margin-bottom:1em}' +
            '.lc-title{font-size:3em;font-weight:700;line-height:1.05;letter-spacing:-.03em;max-height:2.1em;overflow:hidden}' +
            '.lc-meta{margin-top:.7em;font-size:1em;color:rgba(255,255,255,.75)}' +
            '.lc-description{font-size:1em;line-height:1.45;color:rgba(255,255,255,.76);max-height:4.35em;overflow:hidden;margin-top:.85em}' +
            '.lc-button{display:inline-block;margin-top:1.3em;padding:.75em 1.25em;border-radius:.65em;background:rgba(255,255,255,.19);font-weight:700}' +
            '.lc-button.focus{background:#fff;color:#111;box-shadow:0 0 0 .15em rgba(255,255,255,.6)}' +
            '.lc-hero__pagination{position:absolute;right:3.2em;bottom:2.6em;display:flex;align-items:center;gap:.42em;color:rgba(255,255,255,.8);font-size:.9em}.lc-dot{width:.42em;height:.42em;border-radius:50%;background:rgba(255,255,255,.38)}.lc-dot.active{background:#fff}' +
            '.lc-content{position:relative;margin-top:-.1em;padding:0 0 0 3.2em}.lc-row{margin:0 0 1.5em}' +
            '.lc-row__title{font-size:1.36em;font-weight:700;letter-spacing:-.015em;margin:0 0 .65em}' +
            '.lc-strip{overflow:hidden;padding:.3em .1em 1em;white-space:nowrap;scroll-behavior:auto}' +
            '.lc-card{display:inline-block;vertical-align:top;white-space:normal;width:10.1em;margin-right:.95em;position:relative;transition:transform .16s ease;transform-origin:center center}' +
            '.lc-poster{position:relative;width:100%;height:15.15em;border-radius:.6em;overflow:hidden;background:#20232b;box-shadow:0 .4em 1.3em rgba(0,0,0,.25);border:.12em solid transparent}' +
            '.lc-poster img{display:block;width:100%;height:100%;object-fit:cover}.lc-card.focus{transform:scale(1.055);z-index:2}' +
            '.lc-card.focus .lc-poster{border-color:white;box-shadow:0 0 0 .12em white,0 .7em 1.5em rgba(0,0,0,.5)}' +
            '.lc-card__title{font-size:.9em;font-weight:600;line-height:1.3;margin-top:.55em;max-height:2.6em;overflow:hidden}' +
            '.lc-card__meta{font-size:.75em;color:rgba(255,255,255,.55);margin-top:.3em}.lc-message{padding:4em 3.2em;color:rgba(255,255,255,.75);font-size:1.15em}' +
            '.lc-card--wide{width:17em}.lc-card--wide .lc-poster{height:9.6em}.lc-card--wide .lc-card__title{font-size:.92em}.lc-card--continue{width:18em}.lc-card--continue .lc-poster{height:10.1em}.lc-progress{height:.22em;background:rgba(255,255,255,.35);position:absolute;bottom:0;left:0;right:0}.lc-progress span{display:block;height:100%;background:#fff}.lc-more{display:flex;align-items:center;justify-content:center;text-align:center;padding:1em;font-size:1em;font-weight:700;color:rgba(255,255,255,.8)}.lc-card.focus .lc-more{background:#fff;color:#111}' +
            '.lc-retry{display:inline-block;padding:.8em 1.2em;margin-top:1.3em;background:#343840;border-radius:.6em;color:white}.lc-retry.focus{background:white;color:#111}' +
            '@media screen and (max-width:800px){.lc-nav{padding-left:1.5em;gap:0}.lc-brand{margin-right:.5em}.lc-nav__item{padding:.6em}.lc-hero{height:24em}.lc-hero__content{left:1.5em;width:75%}.lc-title{font-size:2.3em}.lc-content{padding-left:1.5em}.lc-card{width:8em}.lc-poster{height:12em}.lc-card--wide,.lc-card--continue{width:14em}.lc-card--wide .lc-poster,.lc-card--continue .lc-poster{height:7.9em}}' +
            '@media (prefers-reduced-motion:reduce){.lc-card,.lc-hero__image{transition:none}}';
        $('head').append('<style id="lampa-cinema-styles">' + css + '</style>');
    }

    function Cinema() {
        var self = this;
        var scroll = new Lampa.Scroll({ mask: true, over: true, step: 300 });
        var html = $('<div class="lc"><div class="lc-nav"><div class="lc-brand">cinema</div><div class="lc-nav__item selector is-current" data-page="home">Главная</div><div class="lc-nav__item selector" data-page="movie">Фильмы</div><div class="lc-nav__item selector" data-page="tv">Сериалы</div><div class="lc-nav__item selector" data-page="favorite">Моё</div><div class="lc-nav__item selector" data-page="search">Поиск</div></div><div class="lc-hero"><div class="lc-hero__image"></div><div class="lc-hero__shade"></div><div class="lc-hero__content"><div class="lc-eyebrow">РЕКОМЕНДУЕМ</div><div class="lc-title">Кино начинается здесь</div><div class="lc-meta"></div><div class="lc-description">Загружаем фильмы и сериалы</div><div class="lc-button selector">Подробнее</div></div><div class="lc-hero__pagination"></div></div><div class="lc-content"></div></div>');
        var content = html.find('.lc-content');
        var button = html.find('.lc-button');
        var current = null;
        var currentType = 'movie';
        var last = false;
        var destroyed = false;
        var runId = 0;
        var rowCount = 0;
        var failedRows = 0;
        var loading = false;
        var navigationRows = [];
        var rowIndex = -1;
        var columnIndex = 0;
        var navIndex = 0;
        var navItems = [];
        var featured = [];
        var featuredIndex = 0;

        function setHero(card, type) {
            var title = card.title || card.name || card.original_title || card.original_name || 'Без названия';
            var date = card.release_date || card.first_air_date || '';
            var rating = Number(card.vote_average || 0);
            var backdrop = image(card.backdrop_path || card.background_image || card.poster_path || card.img, 'w1280');
            current = card;
            currentType = type;
            html.find('.lc-title').text(title);
            html.find('.lc-meta').text((date ? String(date).slice(0, 4) + '  ·  ' : '') + (kind(card, type) === 'tv' ? 'Сериал' : 'Фильм') + (rating ? '  ·  ★ ' + rating.toFixed(1) : ''));
            html.find('.lc-description').text(card.overview || 'Откройте карточку, чтобы узнать больше.');
            html.find('.lc-hero__image').css('background-image', backdrop ? 'url("' + backdrop.replace(/["\\\n\r]/g, '') + '")' : 'none');
        }

        function showFeatured(index) {
            if (!featured.length) return;
            featuredIndex = (index + featured.length) % featured.length;
            setHero(featured[featuredIndex], 'movie');
            var dots = '<span>‹ &nbsp;</span>';
            var i;
            for (i = 0; i < featured.length; i++) dots += '<span class="lc-dot' + (i === featuredIndex ? ' active' : '') + '"></span>';
            dots += '<span>&nbsp; ›</span>';
            html.find('.lc-hero__pagination').html(dots);
        }

        function openPage(page) {
            if (page === 'home') { Navigator.focus(button[0]); return; }
            if (page === 'search') {
                if (Lampa.Search && Lampa.Search.open) Lampa.Search.open();
                else Lampa.Controller.toggle('search');
            } else if (page === 'favorite') {
                Lampa.Activity.push({ url: '', title: 'Избранное', component: 'favorite', type: 'book', page: 1 });
            } else {
                Lampa.Activity.push({ url: page, title: page === 'movie' ? 'Фильмы' : 'Сериалы', component: 'category', source: 'tmdb', page: 1 });
            }
        }

        html.find('.lc-nav__item').each(function (index) {
            var item = $(this);
            navItems.push(item);
            item.on('hover:focus', function () { rowIndex = -2; navIndex = index; last = item; scroll.update(item, false); });
            item.on('hover:enter', function () { openPage(item.attr('data-page')); });
        });

        function focus(element, card, type, strip) {
            last = element;
            if (card) setHero(card, type);
            if (strip && strip[0] && element[0]) {
                var target = element[0];
                var box = strip[0];
                var left = target.offsetLeft - box.offsetLeft;
                if (left < box.scrollLeft + 20) box.scrollLeft = Math.max(0, left - 20);
                else if (left + target.offsetWidth > box.scrollLeft + box.clientWidth - 20) box.scrollLeft = left + target.offsetWidth - box.clientWidth + 35;
            }
            scroll.update(element, false);
        }

        function addRow(title, cards, type, options) {
            options = options || {};
            var valid = [];
            var i;
            for (i = 0; i < cards.length && valid.length < 10; i++) {
                if (cards[i] && cards[i].id && (cards[i].title || cards[i].name)) valid.push(cards[i]);
            }
            if (!valid.length) return;
            rowCount++;
            var section = $('<section class="lc-row"><div class="lc-row__title">' + safe(title) + '</div><div class="lc-strip"></div></section>');
            var strip = section.find('.lc-strip');
            var rowNumber = navigationRows.length;
            var navigationRow = [];
            navigationRows.push(navigationRow);
            valid.forEach(function (card, column) {
                var titleText = card.title || card.name || '';
                var date = card.release_date || card.first_air_date || '';
                var art = options.wide && card.backdrop_path ? card.backdrop_path : (card.poster_path || card.poster || card.img);
                var poster = image(art, options.wide ? 'w500' : 'w342');
                var progress = 0;
                if (options.continue && kind(card, type) === 'movie' && card.original_title && Lampa.Timeline && Lampa.Timeline.watched) {
                    try { progress = Math.max(0, Math.min(100, Number(Lampa.Timeline.watched(card)) || 0)); } catch (ignore) {}
                }
                var className = options.continue ? ' lc-card--continue' : (options.wide ? ' lc-card--wide' : '');
                var markup = '<div class="lc-card selector' + className + '"><div class="lc-poster">' + (poster ? '<img loading="lazy" src="' + safe(poster) + '" alt="">' : '') + (progress ? '<div class="lc-progress"><span style="width:' + progress + '%"></span></div>' : '') + '</div><div class="lc-card__title">' + safe(titleText) + '</div><div class="lc-card__meta">' + safe(date ? String(date).slice(0, 4) : (kind(card, type) === 'tv' ? 'Сериал' : 'Фильм')) + '</div></div>';
                var item = $(markup);
                navigationRow.push(item);
                item.on('hover:focus', function () { rowIndex = rowNumber; columnIndex = column; focus(item, card, type, strip); });
                item.on('hover:enter', function () { openCard(card, type); });
                strip.append(item);
            });
            if (options.row) {
                var more = $('<div class="lc-card selector' + (options.wide ? ' lc-card--wide' : '') + '"><div class="lc-poster lc-more">Посмотреть всё &nbsp;›</div><div class="lc-card__title">' + safe(title) + '</div></div>');
                var moreColumn = navigationRow.length;
                navigationRow.push(more);
                more.on('hover:focus', function () { rowIndex = rowNumber; columnIndex = moreColumn; focus(more, null, type, strip); });
                more.on('hover:enter', function () { openCollection(options.row); });
                strip.append(more);
            }
            content.append(section);
            if (!current) setHero(valid[0], type);
        }

        function addContinue() {
            try {
                if (!Lampa.Favorite || !Lampa.Favorite.continues) return;
                var cards = [].concat(Lampa.Favorite.continues('movie') || [], Lampa.Favorite.continues('tv') || [], Lampa.Favorite.continues('anime') || []);
                if (Lampa.Favorite.get) {
                    var eligible = {};
                    cards.forEach(function (card) { eligible[String(card.id) + ':' + (card.source || 'tmdb')] = true; });
                    cards = (Lampa.Favorite.get({ type: 'history' }) || []).filter(function (card) { return eligible[String(card.id) + ':' + (card.source || 'tmdb')]; });
                }
                addRow('Продолжить просмотр', cards, 'movie', { wide: true, continue: true });
            } catch (error) {
                if (window.console && console.warn) console.warn('[Lampa Cinema] continue unavailable', error);
            }
        }

        function finish() {
            loading = false;
            if (!rowCount) {
                content.append('<div class="lc-message">Не удалось загрузить каталог. Проверьте соединение и настройки источника TMDB.<br><div class="lc-retry selector">Повторить</div></div>');
                html.find('.lc-description').text('Каталог пока недоступен.');
                html.find('.lc-retry').on('hover:focus', function () { rowIndex = navigationRows.length; last = $(this); scroll.update(last, false); }).on('hover:enter', load);
            } else if (failedRows) {
                content.append('<div class="lc-message">Некоторые подборки пока недоступны. <span class="lc-retry selector">Обновить</span></div>');
                html.find('.lc-retry').on('hover:focus', function () { rowIndex = navigationRows.length; last = $(this); scroll.update(last, false); }).on('hover:enter', load);
            }
            if (self.activity && self.activity.loader) self.activity.loader(false);
            if (self.activity && self.activity.toggle && (!Lampa.Activity.active || Lampa.Activity.active().activity === self.activity)) self.activity.toggle();
        }

        function load() {
            if (loading) return;
            loading = true;
            runId++;
            var run = runId;
            var pending = ROWS.length;
            var results = [];
            rowCount = 0;
            failedRows = 0;
            current = null;
            last = false;
            featured = [];
            featuredIndex = 0;
            navigationRows = [];
            rowIndex = -1;
            columnIndex = 0;
            content.empty();
            addContinue();

            function loadRow(row, index) {
                var settled = false;
                function complete(data) {
                    if (settled || destroyed || run !== runId) return;
                    settled = true;
                    clearTimeout(timer);
                    results[index] = data;
                    pending--;
                    if (pending) return;
                    ROWS.forEach(function (item, position) {
                        var result = results[position];
                        if (!result || !result.results || !result.results.length) failedRows++;
                        if (item.path === 'movie/popular' && result && result.results) {
                            featured = result.results.filter(function (card) { return card && card.id && card.backdrop_path; }).slice(0, 5);
                            if (featured.length) showFeatured(0);
                        }
                        addRow(item.title, result && result.results ? result.results : [], item.type, { wide: item.wide, row: item });
                    });
                    finish();
                }
                var timer = setTimeout(function () { complete(null); }, 12000);
                try {
                    Lampa.Api.sources.tmdb.get(row.path, { page: 1 }, function (data) {
                        complete(data);
                    }, function () {
                        complete(null);
                    });
                } catch (error) {
                    complete(null);
                }
            }
            ROWS.forEach(loadRow);
        }

        button.on('hover:focus', function () { rowIndex = -1; last = button; showFeatured(featuredIndex); scroll.update(html.find('.lc-nav'), false); });
        button.on('hover:enter', function () { openCard(current, currentType); });

        function moveRow(direction) {
            if (rowIndex === -2) {
                if (direction > 0) Navigator.focus(button[0]);
                else Lampa.Controller.toggle('head');
                return;
            }
            var nextRow = rowIndex + direction;
            if (nextRow < 0) {
                if (rowIndex >= 0) Navigator.focus(button[0]);
                else if (navItems.length) Navigator.focus(navItems[navIndex][0]);
                return;
            }
            if (nextRow >= navigationRows.length) {
                var retry = html.find('.lc-retry');
                if (retry.length) Navigator.focus(retry[0]);
                return;
            }
            var nextColumn = Math.min(columnIndex, navigationRows[nextRow].length - 1);
            Navigator.focus(navigationRows[nextRow][nextColumn][0]);
        }

        function moveColumn(direction) {
            if (rowIndex === -2) {
                var nextNav = navIndex + direction;
                if (nextNav < 0) Lampa.Controller.toggle('menu');
                else if (nextNav < navItems.length) Navigator.focus(navItems[nextNav][0]);
                return;
            }
            if (rowIndex === -1) {
                if (featured.length > 1) showFeatured(featuredIndex + direction);
                else if (direction < 0) Lampa.Controller.toggle('menu');
                return;
            }
            if (!navigationRows[rowIndex]) {
                if (direction < 0) Lampa.Controller.toggle('menu');
                return;
            }
            var nextColumn = columnIndex + direction;
            if (nextColumn < 0) Lampa.Controller.toggle('menu');
            else if (nextColumn < navigationRows[rowIndex].length) Navigator.focus(navigationRows[rowIndex][nextColumn][0]);
        }

        this.create = function () {
            scroll.minus();
            scroll.append(html);
            load();
            return self.render();
        };
        this.start = function () {
            if (Lampa.Activity.active && Lampa.Activity.active().activity !== self.activity) return;
            Lampa.Controller.add('content', {
                toggle: function () { Lampa.Controller.collectionSet(scroll.render()); Lampa.Controller.collectionFocus(last || button, scroll.render()); },
                up: function () { moveRow(-1); },
                down: function () { moveRow(1); },
                left: function () { moveColumn(-1); },
                right: function () { moveColumn(1); },
                back: function () { Lampa.Activity.backward(); }
            });
            Lampa.Controller.toggle('content');
        };
        this.back = function () { Lampa.Activity.backward(); };
        this.pause = function () {};
        this.stop = function () {};
        this.render = function () { return scroll.render(); };
        this.destroy = function () { destroyed = true; runId++; scroll.destroy(); html.remove(); };
    }

    function addMenu() {
        var list = $('.menu .menu__list').eq(0);
        if (!list.length || list.find('[data-action="lampa_cinema"]').length) return;
        var item = $('<li class="menu__item selector lampa-cinema-menu" data-action="lampa_cinema"><div class="menu__ico">' + ICON + '</div><div class="menu__text">Lampa Cinema</div></li>');
        item.on('hover:enter', function () { Lampa.Activity.push({ url: '', title: 'Lampa Cinema', component: ID, page: 1 }); });
        list.append(item);
    }

    function init() {
        if (started || window.lampaCinemaStarted) return;
        started = true;
        window.lampaCinemaStarted = true;
        styles();
        Lampa.Component.add(ID, Cinema);
        if (Lampa.Manifest) Lampa.Manifest.plugins = { type: 'other', version: '3.0.0', name: 'Lampa Cinema', description: 'Каталог фильмов и сериалов', component: ID };
        addMenu();
        setTimeout(addMenu, 900);
        setTimeout(addMenu, 2500);
        setTimeout(addMenu, 5500);
        if (window.console && console.log) console.log('[Lampa Cinema] 3.0.0 ready');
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
