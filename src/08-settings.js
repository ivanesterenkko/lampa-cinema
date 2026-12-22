        function setting(name) { return !Lampa.Storage || Lampa.Storage.get(name, true) !== false; }
        function updateShell(active) {
            $('body').toggleClass('lc-shell-active', !!active && setting('lc_hide_header'));
            $('body').toggleClass('lc-headless', !!active && setting('lc_hide_header'));
            $('body').toggleClass('lc-reduce-blur', !!active && !setting('lc_glass_blur'));
            $('body').toggleClass('lc-motion-off', !!active && !setting('lc_glass_motion'));
            var opacity = Lampa.Storage.get('lc_glass_opacity', 'medium');
            $('body').toggleClass('lc-glass-low', active && opacity === 'low').toggleClass('lc-glass-high', active && opacity === 'high');
            html.toggleClass('lc-light', !!active && setting('lc_glass_blur') && Lampa.Storage.get('lc_adaptive_light', false) === true);
            if (tvScreen) html.toggleClass('lc-lite-scroll', !setting('lc_tv_motion'));
            if (active && Lampa.Storage.get('lc_meter',false)) startMeter();
            else stopMeter();
            if (Lampa.Layer && Lampa.Layer.update) Lampa.Layer.update();
        }
        var dashboardGroup = 0, dashboardRow = 0;
        var defaults = {
            lc_sleep:0, lc_remaining:false, lc_meter:false, lc_tv_motion:true, lc_auto_start: true, lc_hide_header: true, lc_glass_blur: true, lc_glass_opacity: 'medium',
            lc_glass_motion: true, lc_hero_trailers: true, lc_preview_delay: 7, lc_rotation: 8,
            lc_skip_mode:2, lc_skip_online:false, lc_skip_subs:true, lc_skip_recap:true, lc_skip_protect:true,
            lc_finished_percent: 90, lc_min_seconds: 60, lc_next_delay: 10,
            lc_recommend_personal: true, lc_save_search: true, lc_cache: true, lc_warm: true, lc_adaptive_light: false, lc_guide: false
        };
        function resetCinema() {
            skipCache=[];
            Lampa.Storage.set('lc_skip_choices_'+watchKey(),[]);
            Object.keys(defaults).forEach(function (key) { Lampa.Storage.set(key, defaults[key]); });
            Lampa.Storage.set('lc_layout', {});
            layoutDirty = true;
            changedTaste(); updateShell(true); restartCarousel();
        }
        function openDashboard() {
            if (editorClose || destroyed) return;
            stopTrailer();
            cancelCardPreview();
            clearTimeout(warmTimer);
            html.addClass('lc-frozen');
            var pane = $('<div class="lc-editor-layer lc-dash"><div class="lc-dash-sheet"><div class="lc-dash-side"><strong>Cinema Glass</strong><div class="lc-dash-menu"></div><small>Версия ' + VERSION + '</small></div><div class="lc-dash-main"><div class="lc-dash-heading"></div><div class="lc-dash-list"></div><div class="lc-dash-tip"></div></div></div></div>');
            var menu = pane.find('.lc-dash-menu'), list = pane.find('.lc-dash-list'), tip = pane.find('.lc-dash-tip');
            var tabs = [], rows = [], inside = false, closed = false;
            var groups = [
                ['Основные', [
                    ['Запускать Cinema', 'При следующем запуске Lampa откроется Cinema.', 'lc_auto_start'],
                    ['Скрывать верхнюю панель', 'Оставить на экране только навигацию Cinema.', 'lc_hide_header'],
                    ['История поиска', 'Сохранять последние восемь запросов. При отключении список скрывается.', 'lc_save_search'],
                    ['Вкладки и подборки', 'Порядок, видимость и число категорий в ряду.', 'layout'],
                    ['Быстрое меню', 'Прежнее меню Cinema, настройки Lampa и переход в обычную Lampa.', 'quick'],
                    ['Клавиатура Lampa', 'OK переключает встроенную клавиатуру и системную клавиатуру телевизора. Действует во всей Lampa.', 'keyboard_type']
                ]],
                ['Оформление', [
                    ['Размытие стекла', 'Отключите размытие, если телевизор замедляется при прокрутке.', 'lc_glass_blur'],
                    ['Прозрачность', 'Изменяет прозрачность стеклянных поверхностей.', 'lc_glass_opacity', ['low','medium','high'], ['Меньше','Средняя','Больше']],
                    ['Анимация стекла', 'Отключите для более спокойных переходов.', 'lc_glass_motion'],
                    ['Открывать киногид', 'OK на фильме или сериале откроет киногид. Карточка Lampa останется доступна внутри.', 'lc_guide'],
                    ['Свет от баннера', 'Добавляет мягкий отблеск фонового изображения. Работает с размытием стекла.', 'lc_adaptive_light']
                ]],
                ['Главная', [
                    ['Смена баннера', 'Интервал автоматической смены фильмов. Вручную можно листать в любом режиме.', 'lc_rotation', [0,8,12,20], ['Вручную','8 с','12 с','20 с']],
                    ['Трейлеры в баннере', 'Воспроизводить доступный трейлер при фокусе на кнопке просмотра.', 'lc_hero_trailers'],
                    ['Задержка трейлера', 'Отсчёт начинается при выборе фильма в баннере.', 'lc_preview_delay', [3,5,7,10]],
                    ['Персонализация', 'Использовать историю, отметки и списки для подбора фильмов.', 'lc_recommend_personal'],
                    ['Настроить рекомендации', 'Выберите любимые фильмы и сериалы.', 'taste']
                ]],
                ['Просмотр', [
                    ['Считать просмотренным', 'Порог по позиции плеера. Реальные метки титров и ручная отметка учитываются отдельно.', 'lc_finished_percent', [85,90,95,100]],
                    ['Добавить в продолжение', 'Минимальное время просмотра при известной позиции. Для ViMu нужен ответ плеера.', 'lc_min_seconds', [15,30,60,120]],
                    ['До следующей серии', 'Обратный отсчёт во встроенном плеере при наличии метки титров и следующей серии.', 'lc_next_delay', [5,10,15,20]],
                    ['Smart Skip', 'Встроенный плеер и ViMu с Companion. Умный режим запоминает выбор для сериала. Автопропуск можно отменить кнопкой «Назад» за 4 секунды.', 'lc_skip_mode', [0,1,2,3], ['Выкл.','Кнопка','Умный','Авто']],
                    ['Повтор прошлых серий', 'Учитывать метки повторов отдельно от заставок.', 'lc_skip_recap'],
                    ['Онлайн-метки', 'Отправлять ID сериала, сезон и серию в TheIntroDB, IntroDB и IntroHater. Применяется при новом запуске.', 'lc_skip_online'],
                    ['Подсказки по субтитрам', 'Паузы в доступных субтитрах дают только кнопку, без автопропуска.', 'lc_skip_subs'],
                    ['Сцены после титров', 'При известной сцене или раннем конце титров переход к следующей серии только вручную.', 'lc_skip_protect']
                ]],
                ['Скорость', [
                    ['Кеш каталога', 'Хранить подборки и адреса логотипов и кадров серий пять минут. История и списки загружаются отдельно.', 'lc_cache'],
                    ['Следующий баннер', 'Заранее загрузить один следующий фон при автоматической смене.', 'lc_warm'],
                    ['Быстрый режим', 'Отключить размытие, анимацию, свет, трейлеры и предзагрузку. Включить кеш.', 'fast'],
                    ['Обычный режим', 'Вернуть стандартные параметры эффектов и загрузки.', 'normal'],
                    ['Очистить кеш', 'Удалить подборки и адреса изображений из кеша Cinema. Списки и история сохранятся.', 'clearCache'],
                    ['Эффекты при прокрутке ТВ', 'Блики, анимация карточек и стекло на значках выбранного фильма. Переход между рядами всегда мгновенный.', 'lc_tv_motion'],
                    ['Счётчик производительности', 'Кадры в секунду, задержка до кадра, элементы экрана и очередь постеров. Повторное нажатие скроет панель.', 'lc_meter']
                ]],
                ['Система', [
                    ['Диагностика', 'Загрузка главной и последние 12 операций от 34 мс на этом экране при включённом счётчике.', 'info'],
                    ['Настройки Lampa', 'Выбор плеера, источников и другие системные параметры.', 'nativeSettings'],
                    ['Обычная Lampa', 'Перейти на стандартную главную страницу Lampa.', 'nativeHome'],
                    ['Сбросить настройки', 'Вернуть исходное оформление и параметры Cinema. История и списки сохранятся.', 'reset']
                ]],
                ['Companion', [
                    ['Подключить ViMu', 'Для Android TV. Установите Companion с ivanesterenkko.github.io/lampa-cinema/tv.apk и получите код на телевизоре.', 'pairTV'],
                    ['Проверить связь', 'Проверяет связь с Companion на этом ТВ. Тест плеера доступен в самом приложении.', 'pingTV'],
                    ['Таймер сна', 'Для каждого нового запуска ViMu. Работает, если плеер поддерживает команду паузы.', 'lc_sleep',[0,15,30,60],['Выкл.','15 мин','30 мин','60 мин']],
                    ['Оставшееся время', 'Показывать при запуске и каждые 15 минут. Нужно разрешение поверх видео.', 'lc_remaining'],
                    ['Отключить', 'Остановить сеанс и удалить ключ связи на этом устройстве.', 'unlinkTV']
                ]]
            ];
            function close(returnFocus) {
                if (closed) return;
                closed = true; editorClose = null; pane.remove();
                html.removeClass('lc-frozen');
                if (!destroyed && !paused) {pumpPosters(); queueWindow(); prepareGlass(currentBackdrop);}
                if (returnFocus && ownsActive() && !destroyed) {
                    if (layoutDirty) Lampa.Activity.replace({}, false);
                    else Lampa.Controller.toggle('content');
                }
            }
            function resume() { if (!destroyed && ownsActive()) openDashboard(); }
            function activate(def) {
                if (closed) return;
                var key = def[2], values = def[3];
                if (key === 'keyboard_type') {
                    var mode = Lampa.Storage.get(key, 'lampa') === 'integrate' ? 'lampa' : 'integrate';
                    Lampa.Storage.set(key, mode);
                    $('body').toggleClass('system--keyboard', mode === 'integrate');
                    paint(rows[dashboardRow], def);
                    return;
                }
                if (key === 'fast' || key === 'normal' || key === 'clearCache') {
                    if (key === 'clearCache') {
                        skipCache=[]; clearCatalogue(); recentArt = []; warmImage = null; metrics.hits = 0;
                        tip.text('Кеш каталога очищен.');
                    } else {
                        ['lc_glass_blur','lc_glass_motion','lc_hero_trailers','lc_adaptive_light','lc_warm','lc_cache','lc_tv_motion'].forEach(function (name) {
                            Lampa.Storage.set(name, key === 'fast' ? name === 'lc_cache' : defaults[name]);
                        });
                        updateShell(true);
                        rows.forEach(function (node, i) { paint(node, groups[dashboardGroup][1][i]); });
                        tip.text('Режим применён.');
                    }
                    return;
                }
                if (defaults.hasOwnProperty(key)) {
                    var value = values ? values[(values.indexOf(Lampa.Storage.get(key, defaults[key])) + 1) % values.length] : !Lampa.Storage.get(key, defaults[key]);
                    Lampa.Storage.set(key, value);
                    if (key === 'lc_rotation') restartCarousel();
                    if (key === 'lc_skip_online' && !value) skipCache = [];
                    if (key === 'lc_cache' && !value) {clearCatalogue(); recentArt = []; metrics.hits = 0;}
                    if (key === 'lc_recommend_personal') { changedTaste(); layoutDirty = true; }
                    if (key === 'lc_save_search' && page === 'search') layoutDirty = true;
                    if ((key === 'lc_finished_percent' || key === 'lc_min_seconds') && (page === 'home' || page === 'favorite')) layoutDirty = true;
                    updateShell(true);
                    paint(rows[dashboardRow], def);
                    return;
                }
                close(false);
                Lampa.Controller.toggle('content');
                if (key === 'pairTV' || key === 'pingTV' || key === 'unlinkTV') {
                    var op=key.slice(0,-2);
                    function send(code) {
                        if (op==='pair' && !/^[0-9]{8}$/.test(code)) {resume();return;}
                        companionRequest({op:op,code:code},function (r) {
                            var text=r?'Companion на связи':'Проверьте код, доступ к уведомлениям и локальную связь';
                            if (op==='pair' && r && r.key) text=companionLocal('key',r.key)?'ViMu подключён через Companion':'Не удалось сохранить ключ';
                            if (op==='unlink') {
                                companionLocal('key',null);
                                text=r?'Companion отключён':'Ключ удалён из Lampa. Выполните сброс в Companion';
                            }
                            resume();
                            if (Lampa.Noty) Lampa.Noty.show(text);
                        });
                    }
                    function digit(value) {
                        if (value.length===8) return send(value);
                        settingDialog('Код Companion   '+value+'________'.slice(value.length),'1234567890'.split('').map(function (n) {
                            return {title:n};
                        }),function (item) {digit(value+item.title);},function () {
                            if (value) digit(value.slice(0,-1));else resume();
                        });
                    }
                    if (op!=='pair') send('');
                    else if (Lampa.Input && Lampa.Input.edit) Lampa.Input.edit({title:'Код Companion · 8 цифр',value:'',free:true},function (code) {send(String(code||'').trim());});
                    else digit('');
                }
                else if (key === 'layout') openLayoutMenu();
                else if (key === 'quick') openSettings();
                else if (key === 'nativeSettings') Lampa.Controller.toggle('settings');
                else if (key === 'nativeHome') Lampa.Activity.push({ component: 'main', title: 'Lampa', source: Lampa.Storage.field('source'), cinema_native: true, page: 1 });
                else if (key === 'taste') Lampa.Activity.push({component: ID, title:'Рекомендации', cinema_page:'recommendations', page:1});
                else if (key === 'reset') settingDialog('Сбросить настройки Cinema?', [{title:'Отмена'}, {title:'Сбросить', value:true}], function (choice) {
                    if (choice.value) { resetCinema(); leaveLayout(); } else resume();
                }, resume);
                else if (key === 'info') settingDialog('Cinema Glass · ' + VERSION, [
                    {title: page === 'home' ? (loading ? 'Главная загружается…' : 'Загрузка главной · ' + homeDuration + ' мс') : 'Замеры доступны на главной'},
                    {title: page === 'home' ? 'Подборок на экране · ' + rowCount + '   /   Ошибок · ' + failedRows : 'Откройте настройки с главной страницы'},
                    {title: page === 'home' ? 'Кеш · ' + cacheHits + '   /   Запросы общих подборок · ' + catalogueCalls : 'Кеш общих подборок · ' + (setting('lc_cache') ? 'вкл.' : 'выкл.')}
                ].concat(timingLog.slice().reverse().map(function (line) { return {title:line}; }), [{title:'Назад'}]), resume, resume);
            }
            function paint(item, def) {
                var key = def[2], values = def[3], label = '›';
                if (key === 'keyboard_type') label = Lampa.Storage.get(key, 'lampa') === 'integrate' ? 'Системная' : 'Встроенная';
                else if (values) {
                    var value = Lampa.Storage.get(key, defaults[key]);
                    if (values.indexOf(value) < 0) value = defaults[key];
                    label = def[4] ? def[4][values.indexOf(value)] : value + (key === 'lc_finished_percent' ? '%' : ' с');
                } else if (defaults.hasOwnProperty(key)) {
                    var enabled = Lampa.Storage.get(key, defaults[key]) === true;
                    label = enabled ? 'Вкл.' : 'Выкл.';
                    item.toggleClass('is-on', enabled);
                }
                item.find('.lc-dash-value').text(label);
                item.attr('aria-label', def[0] + ' ' + label);
            }
            // Keep a fixed pool of controls. Only their definitions and labels change.
            var pool = [];
            function createOption(index) {
                var item = $('<div class="lc-dash-option selector"><span class="lc-dash-label"></span><strong class="lc-dash-value"></strong></div>');
                item.on('hover:focus', function () {
                    if (!rows[index]) return;
                    inside = true; dashboardRow = index;
                    tip.text(groups[dashboardGroup][1][index][1]); reveal(item, list);
                });
                item.on('hover:enter', function () {
                    if (!rows[index]) return;
                    dashboardRow = index; activate(groups[dashboardGroup][1][index]);
                });
                pool.push(item); list.append(item);
            }
            function draw() {
                var start = measureStart();
                if (!pool.length) groups.forEach(function (group) {
                    while (pool.length < group[1].length) createOption(pool.length);
                });
                tabs.forEach(function (tab, i) { tab.toggleClass('is-current', i === dashboardGroup); });
                var group = groups[dashboardGroup];
                rows = pool.slice(0,group[1].length);
                pane.find('.lc-dash-heading').text(group[0]);
                tip.text('Вправо или OK — открыть раздел');
                pool.forEach(function (item,index) {
                    var def = group[1][index];
                    item.css('display',def ? '' : 'none');
                    if (!def) return;
                    item.removeClass('is-on');
                    item.find('.lc-dash-label').text(def[0]);
                    paint(item,def);
                });
                list[0].scrollTop = 0;
                measureEnd('Настройки',start);
            }
            function reveal(item, box) {
                var y = item[0].offsetTop, el = box[0];
                if (y < el.scrollTop) el.scrollTop = y;
                else if (y + item[0].offsetHeight > el.scrollTop + el.clientHeight) el.scrollTop = y + item[0].offsetHeight - el.clientHeight;
            }
            function move(target) { if (target && !closed) Navigator.focus(target[0]); }
            function back() { if (inside) move(tabs[dashboardGroup]); else close(true); }
            groups.forEach(function (group, index) {
                var tab = $('<div class="lc-dash-tab selector">' + group[0] + '</div>');
                tab.on('hover:focus', function () {
                    inside = false; reveal(tab, menu);
                    if (dashboardGroup !== index) { dashboardGroup = index; dashboardRow = 0; draw(); }
                    else tip.text('Вправо или OK — открыть раздел');
                });
                tab.on('hover:enter', function () {
                    if (index !== dashboardGroup) { dashboardGroup = index; dashboardRow = 0; draw(); }
                    move(rows[dashboardRow]);
                });
                menu.append(tab); tabs.push(tab);
            });
            $('body').append(pane); editorClose = close;
            pane.on('click', function (e) { if (e.target === pane[0]) close(true); });
            Lampa.Controller.add('lc_dashboard', {
                toggle: function () { draw(); Lampa.Controller.collectionSet(pane); Lampa.Controller.collectionFocus(tabs[dashboardGroup], pane); },
                up: function () { move(inside ? rows[dashboardRow - 1] : tabs[dashboardGroup - 1]); },
                down: function () { move(inside ? rows[dashboardRow + 1] : tabs[dashboardGroup + 1]); },
                right: function () { if (!inside) move(rows[dashboardRow]); },
                left: function () { if (inside) move(tabs[dashboardGroup]); },
                back: back
            });
            Lampa.Controller.toggle('lc_dashboard');
        }
        function openSettings() {
            stopTrailer();
            var items = [
                { title: 'Настроить рекомендации', action: 'recommendations' },
                { title: 'Открывать Cinema при запуске: ' + (setting('lc_auto_start') ? 'вкл.' : 'выкл.'), action: 'auto' },
                { title: 'Скрывать верхнюю панель: ' + (setting('lc_hide_header') ? 'вкл.' : 'выкл.'), action: 'header' },
                { title: 'Размытие стекла: ' + (setting('lc_glass_blur') ? 'вкл.' : 'выкл.'), action: 'blur' },
                { title: 'Анимация стекла: ' + (setting('lc_glass_motion') ? 'вкл.' : 'выкл.'), action: 'motion' },
                { title: 'Трейлеры в баннере: ' + (setting('lc_hero_trailers') ? 'вкл.' : 'выкл.'), action: 'trailers' },
                { title: 'Настроить Cinema', action: 'layout' },
                { title: 'О плагине · версия ' + VERSION, action: 'about' },
                { title: 'Настройки Lampa', action: 'settings' },
                { title: 'Обычная Lampa', action: 'native' }
            ];
            Lampa.Select.show({ title: 'Меню Cinema', items: items, onSelect: function (item) {
                Lampa.Controller.toggle('content');
                if (item.action === 'trailers') {
                    Lampa.Storage.set('lc_hero_trailers', !setting('lc_hero_trailers'));
                    openSettings();
                } else if (item.action === 'auto' || item.action === 'header' || item.action === 'blur' || item.action === 'motion') {
                    var key = item.action === 'auto' ? 'lc_auto_start' : item.action === 'header' ? 'lc_hide_header' : item.action === 'motion' ? 'lc_glass_motion' : 'lc_glass_blur';
                    Lampa.Storage.set(key, !setting(key));
                    updateShell(true);
                    openSettings();
                } else if (item.action === 'recommendations') {
                    Lampa.Activity.push({ component: ID, title: 'Рекомендации', cinema_page: 'recommendations', page: 1 });
                } else if (item.action === 'layout') {
                    openLayoutMenu();
                } else if (item.action === 'about') {
                    Lampa.Select.show({ title: 'О плагине Cinema', items: [{ title: 'Версия ' + VERSION }, { title: 'Назад' }], onSelect: function () { Lampa.Controller.toggle('content'); openSettings(); }, onBack: function () { Lampa.Controller.toggle('content'); openSettings(); } });
                } else if (item.action === 'settings') {
                    Lampa.Controller.toggle('settings');
                } else {
                    Lampa.Activity.push({ component: 'main', title: 'Lampa', source: Lampa.Storage.field('source'), cinema_native: true, page: 1 });
                }
            }, onBack: function () { Lampa.Controller.toggle('content'); } });
        }

        function settingDialog(title, items, onSelect, onBack) {
            Lampa.Select.show({ title: title, items: items, onSelect: function (item) { Lampa.Controller.toggle('content'); onSelect(item); }, onBack: function () { Lampa.Controller.toggle('content'); onBack(); } });
        }
        function leaveLayout() {
            if (layoutDirty && ownsActive()) {
                Lampa.Activity.replace({}, false);
            } else openSettings();
        }
        function editList(key, title, source, getId, parent) {
            var editor = $('<div class="lc-editor-layer"><div class="lc-editor-panel"><div class="lc-editor-head"><div class="lc-editor-title">' + safe(title) + '</div><div class="lc-editor-hint">Стрелки меняют порядок, галочка управляет видимостью. Изменения сохраняются сразу.</div></div><div class="lc-editor-scroll"></div></div></div>');
            var editorScroll = new Lampa.Scroll({ mask: false, over: true, nopadding: true, step: 200 });
            var rows = [], selectedRow = 0, selectedControl = 1, closed = false;
            editor.find('.lc-editor-scroll').append(editorScroll.render());
            $('body').append(editor);
            function closeEditor(returnToMenu) {
                if (closed) return;
                closed = true; editorClose = null; editorScroll.destroy(); editor.remove();
                if (returnToMenu && !destroyed && ownsActive()) { Lampa.Controller.toggle('content'); parent(); }
            }
            editorClose = closeEditor;
            function update(id, action) {
                var cfg = layout(), ids = ordered(source, key, getId).map(getId);
                var hidden = Array.isArray(cfg[key + '_hidden']) ? cfg[key + '_hidden'].slice() : [];
                var position = ids.indexOf(id), next = action === 'up' ? position - 1 : position + 1;
                if (action === 'visibility') {
                    if (hidden.indexOf(id) >= 0) hidden.splice(hidden.indexOf(id), 1); else hidden.push(id);
                    cfg[key + '_hidden'] = hidden;
                } else if (position >= 0 && next >= 0 && next < ids.length) {
                    ids[position] = ids[next]; ids[next] = id; cfg[key + '_order'] = ids;
                } else return;
                Lampa.Storage.set('lc_layout', cfg); layoutDirty = true;
                selectedRow = ids.indexOf(id); draw(); Lampa.Controller.toggle('lc_layout_editor');
            }
            function draw() {
                rows = []; editorScroll.clear();
                var list = ordered(source, key, getId);
                list.forEach(function (entry, index) {
                    var id = getId(entry), visible = visibleIn(key, id);
                    var row = $('<div class="lc-editor-row' + (visible ? '' : ' is-hidden') + '"><div class="lc-editor-name">' + safe(entry.title) + '</div></div>');
                    var controls = [];
                    [
                        { action: 'up', label: 'Переместить выше', disabled: index === 0, icon: '<path d="m5 14 7-7 7 7"/>' },
                        { action: 'down', label: 'Переместить ниже', disabled: index === list.length - 1, icon: '<path d="m5 10 7 7 7-7"/>' },
                        { action: 'visibility', label: visible ? 'Скрыть' : 'Показывать', icon: '<rect x="4" y="4" width="16" height="16" rx="3"/>' + (visible ? '<path d="m8 12 3 3 5-6"/>' : '') }
                    ].forEach(function (control, column) {
                        var item = $('<div class="lc-editor-control selector' + (control.disabled ? ' is-disabled' : '') + '" aria-label="' + safe(control.label + ': ' + entry.title) + '"><svg viewBox="0 0 24 24" aria-hidden="true">' + control.icon + '</svg></div>');
                        if (control.disabled) item.attr('aria-disabled', 'true');
                        controls.push(item);
                        item.on('hover:focus', function () { selectedRow = index; selectedControl = column; editorScroll.update(item, true); });
                        item.on('hover:enter', function () { update(id, control.action); });
                        row.append(item);
                    });
                    rows.push(controls); editorScroll.append(row);
                });
            }
            function availableColumn(index, column) {
                if (rows.length === 1) return 2;
                if (index === 0 && column === 0) return 1;
                if (index === rows.length - 1 && column === 1) return 0;
                return column;
            }
            function moveEditor(index, column, step) {
                if (!rows[index]) return;
                if (step) {
                    while (column >= 0 && column <= 2 && availableColumn(index, column) !== column) column += step;
                } else column = availableColumn(index, column);
                if (rows[index][column]) Navigator.focus(rows[index][column][0]);
            }
            draw();
            Lampa.Controller.add('lc_layout_editor', {
                toggle: function () {
                    Lampa.Controller.collectionSet(editor);
                    if (!rows[selectedRow]) return;
                    selectedControl = availableColumn(selectedRow, selectedControl);
                    Lampa.Controller.collectionFocus(rows[selectedRow][selectedControl], editor);
                },
                up: function () { moveEditor(selectedRow - 1, selectedControl); },
                down: function () { moveEditor(selectedRow + 1, selectedControl); },
                left: function () { moveEditor(selectedRow, selectedControl - 1, -1); },
                right: function () { moveEditor(selectedRow, selectedControl + 1, 1); },
                back: function () { closeEditor(true); }
            });
            editor.on('click', function (event) { if (event.target === editor[0]) closeEditor(true); });
            Lampa.Controller.toggle('lc_layout_editor');
        }
        function openLayoutMenu() {
            var cfg = layout();
            var columns = Number(cfg.category_columns) || 6;
            var opacity = Lampa.Storage.get('lc_glass_opacity', 'medium');
            var items = [
                { title: 'Вкладки: порядок и видимость', action: 'tabs' },
                { title: 'Главная: подборки и порядок', action: 'rows' },
                { title: 'Категории: порядок и видимость', action: 'genres' },
                { title: 'Категорий в ряду: ' + columns, action: 'columns' },
                { title: 'Прозрачность: ' + (opacity === 'low' ? 'меньше' : opacity === 'high' ? 'больше' : 'средняя'), action: 'opacity' },
                { title: 'Сбросить настройки Cinema', action: 'reset' }
            ];
            settingDialog('Настроить Cinema', items, function (item) {
                if (item.action === 'tabs') editList('tabs', 'Вкладки', TABS, tabId, openLayoutMenu);
                else if (item.action === 'rows') editList('rows', 'Подборки главной', [{ title: 'Продолжить просмотр', path: '__continue' }].concat(ROWS), rowId, openLayoutMenu);
                else if (item.action === 'genres') editList('genres', 'Категории', GENRES, genreId, openLayoutMenu);
                else if (item.action === 'columns') settingDialog('Категорий в ряду', [3, 4, 5, 6].map(function (value) { return { title: String(value), value: value }; }), function (choice) { var c = layout(); c.category_columns = choice.value; Lampa.Storage.set('lc_layout', c); layoutDirty = true; openLayoutMenu(); }, openLayoutMenu);
                else if (item.action === 'opacity') settingDialog('Прозрачность', [{ title: 'Меньше', value: 'low' }, { title: 'Средняя', value: 'medium' }, { title: 'Больше', value: 'high' }], function (choice) { Lampa.Storage.set('lc_glass_opacity', choice.value); updateShell(true); openLayoutMenu(); }, openLayoutMenu);
                else if (item.action === 'reset') settingDialog('Сбросить настройки Cinema?', [{ title: 'Сбросить', value: true }, { title: 'Отмена', value: false }], function (choice) {
                    if (choice.value) resetCinema();
                    openLayoutMenu();
                }, openLayoutMenu);
            }, leaveLayout);
        }

        function selectOptions(title, items, selected, callback, onBack, multiple) {
            var pending = multiple ? selected.slice() : null;
            var choices = items.map(function (item) { var checked = multiple ? pending.indexOf(item.value) >= 0 : String(item.value) === String(selected); return multiple ? { title: item.title, value: item.value, checkbox: true, checked: checked } : { title: item.title, value: item.value, selected: checked }; });
            if (multiple) choices.push({ title: 'Готово', value: '__done' });
            $('body').addClass('lc-filter-select-open');
            function closeFilter(next) {
                $('body').removeClass('lc-filter-select-open');
                var reduced = !setting('lc_glass_motion') || (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
                if (!reduced) $('body').addClass('lc-filter-closing');
                filterCloseTimer = setTimeout(function () { $('body').removeClass('lc-filter-closing'); filterCloseTimer = null; if (!destroyed) { Lampa.Controller.toggle('content'); next(); } }, reduced ? 0 : 200);
            }
            Lampa.Select.show({ title: title, items: choices, onCheck: function (item) { if (!multiple) return; var i = pending.indexOf(item.value); if (item.checked && i < 0) pending.push(item.value); else if (!item.checked && i >= 0) pending.splice(i, 1); }, onSelect: function (item) { if (multiple && item.value !== '__done') return; closeFilter(function () { callback(multiple ? pending.slice() : item.value); }); }, onBack: function () { closeFilter(function () { if (onBack) onBack(); else if (last && last[0]) Navigator.focus(last[0]); }); } });
        }
        function addControls(definitions) {
            var tools = $('<div class="lc-tools' + (definitions.some(function (definition) { return definition.filter; }) ? ' lc-filter-tools' : '') + '"></div>');
            var row = [];
            var rowNumber = navigationRows.length;
            navigationRows.push(row);
            definitions.forEach(function (definition, index) {
                var sortIcon = definition.icon === 'sort' ? '<svg class="lc-filter__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h13M4 11h10M4 16h6M19 11v9m-3-3 3 3 3-3"/></svg>' : '';
                var resetIcon = definition.key === 'reset' ? '<svg class="lc-filter__icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11a8 8 0 1 0 3-6M4 3v5h5"/></svg>' : '';
                var item = $('<div class="lc-tool selector' + (definition.filter ? ' lc-filter' : '') + (definition.key === 'reset' ? ' lc-filter-reset' : '') + (definition.active ? ' is-active' : '') + '"' + (definition.filter ? ' role="button" aria-haspopup="dialog" aria-label="' + safe(definition.icon === 'sort' ? 'Сортировка' : definition.title) + '"' : definition.key === 'reset' ? ' role="button"' : '') + '>' + sortIcon + resetIcon + (definition.icon === 'sort' && !definition.active ? '' : safe(definition.title)) + (definition.filter && !definition.icon ? '<span class="lc-filter__arrow" aria-hidden="true">⌄</span>' : '') + '</div>');
                var controlIndex = row.length;
                row.push(item);
                item.on('hover:focus', function () { rowIndex = rowNumber; columnIndex = controlIndex; focus(item); });
                item.on('hover:enter', definition.action);
                tools.append(item);
                if (definition.key && definition.key === filterFocus) { last = item; rowIndex = rowNumber; columnIndex = controlIndex; }
            });
            content.append(tools);
        }
