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

