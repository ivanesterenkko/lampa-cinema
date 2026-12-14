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

