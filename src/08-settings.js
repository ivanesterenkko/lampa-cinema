        function setting(name) { return !Lampa.Storage || Lampa.Storage.get(name, true) !== false; }
        function updateShell(active) {
            $('body').toggleClass('lc-shell-active', !!active && setting('lc_hide_header'));
            $('body').toggleClass('lc-headless', !!active && setting('lc_hide_header'));
            $('body').toggleClass('lc-reduce-blur', !!active && !setting('lc_glass_blur'));
            $('body').toggleClass('lc-motion-off', !!active && !setting('lc_glass_motion'));
            var opacity = Lampa.Storage.get('lc_glass_opacity', 'medium');
            $('body').toggleClass('lc-glass-low', active && opacity === 'low').toggleClass('lc-glass-high', active && opacity === 'high');
            if (Lampa.Layer && Lampa.Layer.update) Lampa.Layer.update();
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
                    if (choice.value) { Lampa.Storage.set('lc_layout', {}); Lampa.Storage.set('lc_glass_opacity', 'medium'); Lampa.Storage.set('lc_glass_blur', true); Lampa.Storage.set('lc_auto_start', true); Lampa.Storage.set('lc_hide_header', true); layoutDirty = true; updateShell(true); }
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
