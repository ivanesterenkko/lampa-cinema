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

