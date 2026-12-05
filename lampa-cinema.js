(function () {
    'use strict';

    var ID = 'lampa_cinema_home';
    var started = false;
    var attempts = 0;
    var ROWS = [
        { title: 'Популярные фильмы', path: 'movie/popular', type: 'movie' },
        { title: 'Новинки кино', path: 'movie/now_playing', type: 'movie' },
        { title: 'Популярные сериалы', path: 'tv/popular', type: 'tv' },
        { title: 'Высоко оценённые фильмы', path: 'movie/top_rated', type: 'movie' },
        { title: 'Для всей семьи', path: 'discover/movie?with_genres=10751', type: 'movie' }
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

    function styles() {
        if (document.getElementById('lampa-cinema-styles')) return;
        var css = '' +
            '.lampa-cinema-menu .menu__ico svg{width:1.55em;height:1.55em}' +
            '.lc{color:#fff;background:#090a0d;min-height:100%;padding-bottom:4em;overflow:hidden}' +
            '.lc *{box-sizing:border-box}.lc-hero{height:28em;position:relative;background:#161a22;overflow:hidden}' +
            '.lc-hero__image{position:absolute;top:0;right:0;bottom:0;left:0;background-size:cover;background-position:center 25%;opacity:.85;transition:opacity .25s ease}' +
            '.lc-hero__shade{position:absolute;top:0;right:0;bottom:0;left:0;background:linear-gradient(90deg,rgba(8,9,13,.97) 0%,rgba(8,9,13,.79) 35%,rgba(8,9,13,.10) 78%),linear-gradient(0deg,#090a0d 0%,transparent 42%)}' +
            '.lc-hero__content{position:absolute;left:3.2em;bottom:2.6em;width:51%;max-width:45em}' +
            '.lc-eyebrow{font-size:.77em;font-weight:700;letter-spacing:.23em;color:rgba(255,255,255,.7);margin-bottom:1em}' +
            '.lc-title{font-size:3em;font-weight:700;line-height:1.05;letter-spacing:-.03em;max-height:2.1em;overflow:hidden}' +
            '.lc-meta{margin-top:.7em;font-size:1em;color:rgba(255,255,255,.75)}' +
            '.lc-description{font-size:1em;line-height:1.45;color:rgba(255,255,255,.76);max-height:4.35em;overflow:hidden;margin-top:.85em}' +
            '.lc-button{display:inline-block;margin-top:1.3em;padding:.75em 1.25em;border-radius:.65em;background:rgba(255,255,255,.19);font-weight:700}' +
            '.lc-button.focus{background:#fff;color:#111;box-shadow:0 0 0 .15em rgba(255,255,255,.6)}' +
            '.lc-content{position:relative;margin-top:-.1em;padding:0 0 0 3.2em}.lc-row{margin:0 0 1.5em}' +
            '.lc-row__title{font-size:1.36em;font-weight:700;letter-spacing:-.015em;margin:0 0 .65em}' +
            '.lc-strip{overflow:hidden;padding:.3em .1em 1em;white-space:nowrap;scroll-behavior:auto}' +
            '.lc-card{display:inline-block;vertical-align:top;white-space:normal;width:10.1em;margin-right:.95em;position:relative;transition:transform .16s ease;transform-origin:center center}' +
            '.lc-poster{width:100%;height:15.15em;border-radius:.6em;overflow:hidden;background:#20232b;box-shadow:0 .4em 1.3em rgba(0,0,0,.25);border:.12em solid transparent}' +
            '.lc-poster img{display:block;width:100%;height:100%;object-fit:cover}.lc-card.focus{transform:scale(1.055);z-index:2}' +
            '.lc-card.focus .lc-poster{border-color:white;box-shadow:0 0 0 .12em white,0 .7em 1.5em rgba(0,0,0,.5)}' +
            '.lc-card__title{font-size:.9em;font-weight:600;line-height:1.3;margin-top:.55em;max-height:2.6em;overflow:hidden}' +
            '.lc-card__meta{font-size:.75em;color:rgba(255,255,255,.55);margin-top:.3em}.lc-message{padding:4em 3.2em;color:rgba(255,255,255,.75);font-size:1.15em}' +
            '.lc-retry{display:inline-block;padding:.8em 1.2em;margin-top:1.3em;background:#343840;border-radius:.6em;color:white}.lc-retry.focus{background:white;color:#111}' +
            '@media screen and (max-width:800px){.lc-hero{height:24em}.lc-hero__content{left:1.5em;width:75%}.lc-title{font-size:2.3em}.lc-content{padding-left:1.5em}.lc-card{width:8em}.lc-poster{height:12em}}' +
            '@media (prefers-reduced-motion:reduce){.lc-card,.lc-hero__image{transition:none}}';
        $('head').append('<style id="lampa-cinema-styles">' + css + '</style>');
    }

    function Cinema() {
        var self = this;
        var scroll = new Lampa.Scroll({ mask: true, over: true, step: 300 });
        var html = $('<div class="lc"><div class="lc-hero"><div class="lc-hero__image"></div><div class="lc-hero__shade"></div><div class="lc-hero__content"><div class="lc-eyebrow">LAMPA CINEMA</div><div class="lc-title">Кино начинается здесь</div><div class="lc-meta"></div><div class="lc-description">Загружаем фильмы и сериалы</div><div class="lc-button selector">▶ &nbsp;Подробнее</div></div></div><div class="lc-content"></div></div>');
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

        function addRow(title, cards, type) {
            var valid = [];
            var i;
            for (i = 0; i < cards.length && valid.length < 14; i++) {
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
                var poster = image(card.poster_path || card.poster || card.img, 'w342');
                var markup = '<div class="lc-card selector"><div class="lc-poster">' + (poster ? '<img loading="lazy" src="' + safe(poster) + '" alt="">' : '') + '</div><div class="lc-card__title">' + safe(titleText) + '</div><div class="lc-card__meta">' + safe(date ? String(date).slice(0, 4) : (kind(card, type) === 'tv' ? 'Сериал' : 'Фильм')) + '</div></div>';
                var item = $(markup);
                navigationRow.push(item);
                item.on('hover:focus', function () { rowIndex = rowNumber; columnIndex = column; focus(item, card, type, strip); });
                item.on('hover:enter', function () { openCard(card, type); });
                strip.append(item);
            });
            content.append(section);
            if (!current) setHero(valid[0], type);
        }

        function addContinue() {
            try {
                if (!Lampa.Favorite || !Lampa.Favorite.continues) return;
                var cards = [].concat(Lampa.Favorite.continues('movie') || [], Lampa.Favorite.continues('tv') || [], Lampa.Favorite.continues('anime') || []);
                addRow('Продолжить просмотр', cards, 'movie');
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
            if (self.activity && self.activity.toggle) self.activity.toggle();
        }

        function load() {
            if (loading) return;
            loading = true;
            runId++;
            var run = runId;
            var index = 0;
            rowCount = 0;
            failedRows = 0;
            current = null;
            last = false;
            navigationRows = [];
            rowIndex = -1;
            columnIndex = 0;
            content.empty();
            addContinue();

            function next() {
                if (destroyed || run !== runId) return;
                if (index >= ROWS.length) return finish();
                var row = ROWS[index++];
                var settled = false;
                var timer = setTimeout(function () { if (!settled) { settled = true; failedRows++; next(); } }, 12000);
                try {
                    Lampa.Api.sources.tmdb.get(row.path, { page: 1 }, function (data) {
                        if (settled || destroyed || run !== runId) return;
                        settled = true;
                        clearTimeout(timer);
                        if (!data || !data.results || !data.results.length) failedRows++;
                        addRow(row.title, data && data.results ? data.results : [], row.type);
                        next();
                    }, function () {
                        if (settled || destroyed || run !== runId) return;
                        settled = true;
                        clearTimeout(timer);
                        failedRows++;
                        next();
                    });
                } catch (error) {
                    if (!settled) { settled = true; clearTimeout(timer); failedRows++; next(); }
                }
            }
            next();
        }

        button.on('hover:focus', function () { rowIndex = -1; last = button; scroll.update(button, false); });
        button.on('hover:enter', function () { openCard(current, currentType); });

        function moveRow(direction) {
            var nextRow = rowIndex + direction;
            if (nextRow < 0) {
                if (rowIndex >= 0) Navigator.focus(button[0]);
                else Lampa.Controller.toggle('head');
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
            if (rowIndex < 0 || !navigationRows[rowIndex]) {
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
                toggle: function () { Lampa.Controller.collectionSet(scroll.render()); Lampa.Controller.collectionFocus(last || false, scroll.render()); },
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
        if (Lampa.Manifest) Lampa.Manifest.plugins = { type: 'other', version: '2.0.0', name: 'Lampa Cinema', description: 'Каталог фильмов и сериалов', component: ID };
        addMenu();
        setTimeout(addMenu, 900);
        setTimeout(addMenu, 2500);
        setTimeout(addMenu, 5500);
        if (window.console && console.log) console.log('[Lampa Cinema] 2.0.0 ready');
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
