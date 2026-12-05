(function () {
    'use strict';

    var PLUGIN_ID = 'lampa_cinema';
    var COMPONENT_ID = 'lampa_cinema_home';
    var VERSION = '1.0.0';
    var initialized = false;
    var bootAttempts = 0;

    var ICON = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="6" y="12" width="52" height="40" rx="9" fill="none" stroke="currentColor" stroke-width="4"/><path d="M25 23l17 9-17 9V23z" fill="currentColor"/><path d="M22 7l10 5 10-5" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    var SECTIONS = [
        {
            title: 'Главное',
            items: [
                tile('popular', 'Сейчас в тренде', 'Фильмы, которые обсуждают сегодня', 'Хиты', 'movie/popular', 'tone-blue'),
                tile('new', 'Новые премьеры', 'Свежие фильмы с заметным числом оценок', 'Новое', 'discover/movie?sort_by=primary_release_date.desc&vote_count.gte=25', 'tone-violet'),
                tile('top', 'Лучшие фильмы', 'Высокие оценки зрителей', 'Топ', 'movie/top_rated', 'tone-gold'),
                tile('series', 'Популярные сериалы', 'Главные сериалы прямо сейчас', 'Сериалы', 'tv/popular', 'tone-red')
            ]
        },
        {
            title: 'Онлайн-кинотеатры',
            items: [
                tile('apple', 'Apple TV+', 'Оригинальные фильмы и сериалы Apple', 'tv+', 'discover/tv?with_networks=2552', 'tone-silver'),
                tile('netflix', 'Netflix', 'Популярные проекты Netflix', 'N', 'discover/tv?with_networks=213', 'tone-red'),
                tile('hbo', 'HBO', 'Сериалы и мини-сериалы HBO', 'HBO', 'discover/tv?with_networks=49', 'tone-purple'),
                tile('disney', 'Disney+', 'Семейные фильмы и сериалы', 'Disney+', 'discover/tv?with_networks=2739', 'tone-blue')
            ]
        },
        {
            title: 'По настроению',
            items: [
                tile('scifi', 'Фантастика', 'Другие миры, технологии и космос', 'SF', 'discover/movie?with_genres=878', 'tone-cyan'),
                tile('thriller', 'Триллеры', 'Напряжённые истории до финальных титров', '!', 'discover/movie?with_genres=53', 'tone-graphite'),
                tile('comedy', 'Комедии', 'Лёгкое кино для хорошего вечера', ':)', 'discover/movie?with_genres=35', 'tone-orange'),
                tile('family', 'Для всей семьи', 'Анимация и семейные приключения', 'Kids', 'discover/movie?with_genres=10751,16', 'tone-green')
            ]
        }
    ];

    function tile(id, title, description, badge, url, tone) {
        return {
            id: id,
            title: title,
            description: description,
            badge: badge,
            tone: tone,
            activity: {
                url: url,
                title: title,
                component: 'category_full',
                source: 'tmdb',
                card_type: true,
                page: 1
            }
        };
    }

    function escapeHtml(value) {
        return String(value)
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#039;');
    }

    function copyObject(source) {
        var target = {};
        var key;

        for (key in source) {
            if (Object.prototype.hasOwnProperty.call(source, key)) target[key] = source[key];
        }

        return target;
    }

    function allTiles() {
        var map = {};
        var sectionIndex;
        var itemIndex;

        for (sectionIndex = 0; sectionIndex < SECTIONS.length; sectionIndex++) {
            for (itemIndex = 0; itemIndex < SECTIONS[sectionIndex].items.length; itemIndex++) {
                map[SECTIONS[sectionIndex].items[itemIndex].id] = SECTIONS[sectionIndex].items[itemIndex];
            }
        }

        return map;
    }

    var TILE_MAP = allTiles();

    function buildMarkup() {
        var output = '';
        var sectionIndex;
        var itemIndex;

        output += '<div class="lampa-cinema">';
        output += '<div class="lampa-cinema__hero tone-blue">';
        output += '<div class="lampa-cinema__eyebrow">LAMPA CINEMA</div>';
        output += '<div class="lampa-cinema__hero-title">Сейчас в тренде</div>';
        output += '<div class="lampa-cinema__hero-description">Фильмы, которые обсуждают сегодня</div>';
        output += '<div class="lampa-cinema__hero-hint">Выберите подборку пультом</div>';
        output += '</div>';

        for (sectionIndex = 0; sectionIndex < SECTIONS.length; sectionIndex++) {
            output += '<section class="lampa-cinema__section">';
            output += '<div class="lampa-cinema__section-title">' + escapeHtml(SECTIONS[sectionIndex].title) + '</div>';
            output += '<div class="lampa-cinema__grid">';

            for (itemIndex = 0; itemIndex < SECTIONS[sectionIndex].items.length; itemIndex++) {
                var item = SECTIONS[sectionIndex].items[itemIndex];
                output += '<div class="lampa-cinema__tile selector ' + escapeHtml(item.tone) + '" data-cinema-id="' + escapeHtml(item.id) + '">';
                output += '<div class="lampa-cinema__tile-shine"></div>';
                output += '<div class="lampa-cinema__badge">' + escapeHtml(item.badge) + '</div>';
                output += '<div class="lampa-cinema__tile-copy">';
                output += '<div class="lampa-cinema__tile-title">' + escapeHtml(item.title) + '</div>';
                output += '<div class="lampa-cinema__tile-description">' + escapeHtml(item.description) + '</div>';
                output += '</div>';
                output += '<div class="lampa-cinema__arrow">›</div>';
                output += '</div>';
            }

            output += '</div>';
            output += '</section>';
        }

        output += '<div class="lampa-cinema__footer">Карточки и поиск воспроизведения остаются штатными — установленные расширения Lampa продолжат работать.</div>';
        output += '</div>';

        return output;
    }

    function installStyles() {
        if (document.getElementById('lampa-cinema-styles')) return;

        var css = '' +
            '.lampa-cinema-menu .menu__ico svg{width:1.55em;height:1.55em}' +
            '.lampa-cinema{padding:1.4em 2.2em 3em;color:#fff;font-family:inherit}' +
            '.lampa-cinema__scroll{scroll-behavior:smooth}' +
            '.lampa-cinema__hero{position:relative;min-height:14em;margin-bottom:2em;padding:3.2em 3.4em;border-radius:1.55em;overflow:hidden;box-sizing:border-box;background:#173d79}' +
            '.lampa-cinema__hero:before{content:"";position:absolute;inset:0;background:radial-gradient(circle at 78% 18%,rgba(255,255,255,.32),transparent 30%),linear-gradient(112deg,rgba(0,0,0,.08),rgba(0,0,0,.58));pointer-events:none}' +
            '.lampa-cinema__hero:after{content:"";position:absolute;width:18em;height:18em;right:5%;top:-36%;border:1px solid rgba(255,255,255,.25);border-radius:50%;box-shadow:0 0 0 4em rgba(255,255,255,.035),0 0 0 8em rgba(255,255,255,.025);pointer-events:none}' +
            '.lampa-cinema__hero>*{position:relative;z-index:1}' +
            '.lampa-cinema__eyebrow{font-size:.92em;letter-spacing:.28em;font-weight:700;opacity:.74;margin-bottom:1.2em}' +
            '.lampa-cinema__hero-title{font-size:3.1em;line-height:1.03;font-weight:700;letter-spacing:-.035em;max-width:70%}' +
            '.lampa-cinema__hero-description{font-size:1.25em;line-height:1.4;opacity:.82;margin-top:.7em;max-width:55%}' +
            '.lampa-cinema__hero-hint{display:inline-block;margin-top:1.7em;padding:.62em 1em;border-radius:2em;background:rgba(255,255,255,.16);font-size:.88em}' +
            '.lampa-cinema__section{margin:0 0 2.15em}' +
            '.lampa-cinema__section-title{font-size:1.55em;font-weight:650;margin:0 0 .85em .12em}' +
            '.lampa-cinema__grid{display:flex;flex-wrap:wrap;margin:-.55em}' +
            '.lampa-cinema__tile{position:relative;width:calc(25% - 1.1em);min-height:10.4em;margin:.55em;padding:1.25em;border-radius:1.1em;overflow:hidden;box-sizing:border-box;background:#222;color:#fff;transform:scale(1);transition:transform .18s ease,box-shadow .18s ease,border-color .18s ease;border:.14em solid rgba(255,255,255,.08)}' +
            '.lampa-cinema__tile.focus{transform:scale(1.055);z-index:3;border-color:rgba(255,255,255,.94);box-shadow:0 .9em 2.3em rgba(0,0,0,.48)}' +
            '.lampa-cinema__tile-shine{position:absolute;inset:0;background:radial-gradient(circle at 75% 15%,rgba(255,255,255,.33),transparent 40%),linear-gradient(145deg,rgba(255,255,255,.05),rgba(0,0,0,.36));pointer-events:none}' +
            '.lampa-cinema__badge{position:relative;display:inline-block;font-size:1.42em;font-weight:750;letter-spacing:-.04em}' +
            '.lampa-cinema__tile-copy{position:absolute;left:1.25em;right:2.1em;bottom:1.15em}' +
            '.lampa-cinema__tile-title{font-size:1.2em;font-weight:700;line-height:1.15}' +
            '.lampa-cinema__tile-description{font-size:.78em;line-height:1.25;opacity:.72;margin-top:.35em;max-height:2.5em;overflow:hidden}' +
            '.lampa-cinema__arrow{position:absolute;right:.8em;bottom:.86em;font-size:1.75em;opacity:.52}' +
            '.lampa-cinema__footer{margin-top:.7em;padding:1em 1.2em;border-radius:.9em;background:rgba(255,255,255,.06);color:rgba(255,255,255,.58);font-size:.82em;line-height:1.4}' +
            '.lampa-cinema .tone-blue{background-color:#1459c7}.lampa-cinema .tone-violet{background-color:#6137a8}.lampa-cinema .tone-gold{background-color:#a16312}.lampa-cinema .tone-red{background-color:#9c1c2a}.lampa-cinema .tone-silver{background-color:#44515f}.lampa-cinema .tone-purple{background-color:#392b74}.lampa-cinema .tone-cyan{background-color:#087a8c}.lampa-cinema .tone-graphite{background-color:#27313b}.lampa-cinema .tone-orange{background-color:#ad4b19}.lampa-cinema .tone-green{background-color:#217348}' +
            '.lampa-cinema__hero.tone-blue{background-color:#1459c7}.lampa-cinema__hero.tone-violet{background-color:#6137a8}.lampa-cinema__hero.tone-gold{background-color:#a16312}.lampa-cinema__hero.tone-red{background-color:#9c1c2a}.lampa-cinema__hero.tone-silver{background-color:#44515f}.lampa-cinema__hero.tone-purple{background-color:#392b74}.lampa-cinema__hero.tone-cyan{background-color:#087a8c}.lampa-cinema__hero.tone-graphite{background-color:#27313b}.lampa-cinema__hero.tone-orange{background-color:#ad4b19}.lampa-cinema__hero.tone-green{background-color:#217348}' +
            '@media screen and (max-width:1100px){.lampa-cinema{padding:1.1em 1.4em 2.5em}.lampa-cinema__tile{width:calc(33.333% - 1.1em)}.lampa-cinema__hero-title{font-size:2.55em}}' +
            '@media screen and (max-width:760px){.lampa-cinema__tile{width:calc(50% - 1.1em);min-height:9.3em}.lampa-cinema__hero{padding:2.2em;min-height:12em}.lampa-cinema__hero-title{max-width:100%;font-size:2.05em}.lampa-cinema__hero-description{max-width:85%}}' +
            '@media (prefers-reduced-motion:reduce){.lampa-cinema__tile{transition:none}.lampa-cinema__scroll{scroll-behavior:auto}}';

        $('head').append('<style id="lampa-cinema-styles">' + css + '</style>');
    }

    function CinemaComponent() {
        var self = this;
        var scroll = new Lampa.Scroll({ mask: true, over: true });
        var html = $(buildMarkup());
        var lastFocused = false;
        var hero = html.find('.lampa-cinema__hero');
        var heroTitle = html.find('.lampa-cinema__hero-title');
        var heroDescription = html.find('.lampa-cinema__hero-description');

        function setHero(item) {
            var tones = 'tone-blue tone-violet tone-gold tone-red tone-silver tone-purple tone-cyan tone-graphite tone-orange tone-green';
            hero.removeClass(tones).addClass(item.tone);
            heroTitle.text(item.title);
            heroDescription.text(item.description);
        }

        function openTile(item) {
            if (!item || !item.activity) return;
            Lampa.Activity.push(copyObject(item.activity));
        }

        html.find('[data-cinema-id]').each(function () {
            var element = $(this);
            var item = TILE_MAP[element.attr('data-cinema-id')];

            element.on('hover:focus', function () {
                lastFocused = element;
                setHero(item);
            });

            element.on('hover:enter', function () {
                openTile(item);
            });
        });

        this.create = function () {
            scroll.render().addClass('lampa-cinema__scroll');
            scroll.append(html);

            if (self.activity && self.activity.loader) self.activity.loader(false);
            if (self.activity && self.activity.toggle) self.activity.toggle();

            return self.render();
        };

        this.start = function () {
            if (Lampa.Activity.active && Lampa.Activity.active().activity !== self.activity) return;

            Lampa.Controller.add('content', {
                toggle: function () {
                    Lampa.Controller.collectionSet(scroll.render(), html);
                    Lampa.Controller.collectionFocus(lastFocused || false, scroll.render());
                },
                up: function () {
                    if (window.Navigator && Navigator.canmove('up')) Navigator.move('up');
                    else Lampa.Controller.toggle('head');
                },
                down: function () {
                    if (window.Navigator) Navigator.move('down');
                },
                left: function () {
                    if (window.Navigator && Navigator.canmove('left')) Navigator.move('left');
                    else Lampa.Controller.toggle('menu');
                },
                right: function () {
                    if (window.Navigator && Navigator.canmove('right')) Navigator.move('right');
                },
                back: function () {
                    self.back();
                }
            });

            Lampa.Controller.toggle('content');
        };

        this.pause = function () {};
        this.stop = function () {};

        this.back = function () {
            Lampa.Activity.backward();
        };

        this.render = function () {
            return scroll.render();
        };

        this.destroy = function () {
            try { scroll.destroy(); } catch (error) {}
            html.remove();
            lastFocused = false;
            hero = null;
            heroTitle = null;
            heroDescription = null;
        };
    }

    function addMenuItem() {
        var list = $('.menu .menu__list').eq(0);

        if (!list.length) return false;
        if (list.find('[data-action="' + PLUGIN_ID + '"]').length) return true;

        var item = $('<li class="menu__item selector lampa-cinema-menu" data-action="' + PLUGIN_ID + '">' +
            '<div class="menu__ico">' + ICON + '</div>' +
            '<div class="menu__text">Lampa Cinema</div>' +
            '</li>');

        item.on('hover:enter', function () {
            Lampa.Activity.push({
                url: '',
                title: 'Lampa Cinema',
                component: COMPONENT_ID,
                page: 1
            });
        });

        list.append(item);
        return true;
    }

    function initialize() {
        if (initialized) return;
        initialized = true;

        installStyles();
        Lampa.Component.add(COMPONENT_ID, CinemaComponent);

        try {
            if (Lampa.Manifest) {
                Lampa.Manifest.plugins = {
                    type: 'other',
                    version: VERSION,
                    name: 'Lampa Cinema',
                    description: 'Apple TV-подобный каталог на базе штатного TMDB Lampa',
                    component: COMPONENT_ID
                };
            }
        } catch (error) {}

        addMenuItem();
        setTimeout(addMenuItem, 900);
        setTimeout(addMenuItem, 2500);
        setTimeout(addMenuItem, 5500);

        if (window.console && console.log) console.log('[Lampa Cinema] v' + VERSION + ' ready');
    }

    function boot() {
        bootAttempts += 1;

        if (!window.Lampa || !window.Lampa.Listener || !window.Lampa.Component) {
            if (bootAttempts < 240) setTimeout(boot, 250);
            return;
        }

        if (window.appready) initialize();
        else {
            Lampa.Listener.follow('app', function (event) {
                if (event.type === 'ready') initialize();
            });
        }
    }

    boot();
})();
