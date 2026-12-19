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
