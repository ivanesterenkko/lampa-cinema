        // The row array always contains navigation metadata. Only nearby rows own DOM nodes.
        var windowFrame = 0, virtualHome = false, posterJobs = [], activePosters = [];
        var metrics = {last:0, input:0, wait:0, frame:0, hits:0};
        var recentArt = [], activeBackdrop, heroMotion = [], movingTimer;
        function requestFrame(fn) { return window.requestAnimationFrame(fn); }
        function cancelFrame(id) { if (id && window.cancelAnimationFrame) window.cancelAnimationFrame(id); }
        function nowMs() { return window.performance && window.performance.now ? window.performance.now() : Date.now(); }
        function fullMotion() {
            return setting('lc_glass_motion') && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        }
        function stopMeter() {
            cancelFrame(metrics.frame);
            metrics.frame = metrics.last = metrics.input = 0;
            if (metrics.node) { metrics.node.remove(); metrics.node = null; }
        }
        function startMeter() {
            if (metrics.node || !window.requestAnimationFrame || !Lampa.Storage || !Lampa.Storage.get('lc_meter',false) || paused || destroyed) return;
            metrics.node = $('<div class="lc-meter">Cinema · …</div>');
            $('body').append(metrics.node);
            var count = 0, elapsed = 0, slow = 0;
            function sample() {
                if (!metrics.node || destroyed || paused) return;
                var now = nowMs(), dt = now - metrics.last;
                if (metrics.input) {metrics.wait = Math.round(now - metrics.input); metrics.input = 0;}
                if (metrics.last && dt > 0 && !document.hidden) {
                    count++; elapsed += dt;
                    if (dt > 34) slow++;
                    if (elapsed >= 1000) {
                        var root = html[0], heap = window.performance && window.performance.memory;
                        var nodes = root && root.getElementsByTagName ? root.getElementsByTagName('*').length : '—';
                        metrics.node.text(Math.round(1000*count/elapsed) + ' FPS · ' + (elapsed/count).toFixed(1) +
                            ' мс · >34 мс: ' + slow + ' · Ввод → кадр: ' + (metrics.wait || '—') + ' мс' +
                            ' · DOM: ' + nodes + ' · Постеры: ' + activePosters.length + '/' + posterJobs.length +
                            ' · Кеш: ' + cacheHits + ' + ' + metrics.hits + (heap && heap.usedJSHeapSize ? ' · JS: ' + Math.round(heap.usedJSHeapSize/1048576) + ' МБ' : ''));
                        count = elapsed = slow = 0;
                    }
                }
                metrics.last = document.hidden ? 0 : now;
                metrics.frame = requestFrame(sample);
            }
            metrics.frame = requestFrame(sample);
        }
        function inputStarted() {
            if (metrics.node && !metrics.input) metrics.input = nowMs();
        }
        function cancelArt() {
            if (!activeBackdrop) return;
            activeBackdrop.onload = activeBackdrop.onerror = null;
            if (activeBackdrop.removeAttribute) activeBackdrop.removeAttribute('src');
            activeBackdrop = null;
        }
        function clearPosters(row) {
            posterJobs = row ? posterJobs.filter(function (job) {return job.row !== row;}) : [];
            activePosters.slice().forEach(function (job) {
                if (row && job.row !== row) return;
                job.close(true);
                if (job.node.removeAttribute) job.node.removeAttribute('src');
            });
        }
        function startPoster(job) {
            var node = job.node, done = false;
            activePosters.push(job);
            job.close = function (cancel) {
                if (done) return;
                done = true;
                clearTimeout(job.timer);
                node.onload = node.onerror = null;
                activePosters.splice(activePosters.indexOf(job),1);
                if (!cancel) pumpPosters();
            };
            node.onload = node.onerror = function () {job.close(false);};
            job.timer = setTimeout(function () {
                job.close(true);
                if (node.removeAttribute) node.removeAttribute('src');
                pumpPosters();
            },15000);
            node.loading = 'eager';
            node.decoding = 'async';
            node.src = job.url;
        }
        function pumpPosters() {
            if (destroyed || paused || editorClose) return;
            while (activePosters.length < 4 && posterJobs.length) startPoster(posterJobs.shift());
        }
        function prioritize(row, column, direction) {
            if (!posterJobs.length) return;
            var near = [], later = [];
            posterJobs.forEach(function (job) {
                if (job.row === row && (job.index === column || (job.index-column)*direction > 0 && Math.abs(job.index-column) <= 4)) near.push(job);
                else later.push(job);
            });
            near.sort(function (a,b) {return Math.abs(a.index-column)-Math.abs(b.index-column);});
            posterJobs = near.concat(later);
        }
        function mountRow(row) {
            if (!row || !row.build || row.mounted) return;
            row.strip.css('height','');
            row.build();
            row.mounted = true;
            homeNavigationDirty = true;
            loadPosters(row);
        }
        function unmountRow(row) {
            clearPosters(row);
            row.strip.css('height',row.height || row.estimate).empty();
            row.mounted = false;
            row.geometry = null;
            row.stub();
            homeNavigationDirty = true;
        }
        function syncWindow() {
            windowFrame = 0;
            if (!virtualHome || destroyed || paused || editorClose) return;
            var center = Math.max(0, Math.min(rowIndex,navigationRows.length-1));
            var low = Math.max(0,center-1), high = Math.max(3,center+2);
            if (!wideHome()) {low=0; high=navigationRows.length;}
            if (wideHome() && center >= navigationRows.length-2) low = Math.max(0,navigationRows.length-4);
            var remove = [];
            navigationRows.forEach(function (row,i) {
                if (row.build && row.mounted && (i < low || i > high) && row.indexOf(last) < 0) {
                    var height = row.strip[0].offsetHeight;
                    if (height) row.height = height + 'px';
                    remove.push(row);
                }
            });
            remove.forEach(unmountRow);
            for (var j=low;j<=high;j++) mountRow(navigationRows[j]);
            // Re-align when moving backwards into a row whose measured height changed.
            var selected = navigationRows[rowIndex];
            if (selected && selected.section && wideHome() && !smoothRows() && content[0].scrollTop !== selected.section[0].offsetTop) {
                content[0].scrollTop = selected.section[0].offsetTop;
            }
            var controller = Lampa.Controller.enabled && Lampa.Controller.enabled();
            if (homeNavigationDirty && ownsActive() && started && (!controller || controller.name === 'content')) {
                Lampa.Controller.collectionSet(scroll.render());
                homeNavigationDirty = false;
            }
            pumpPosters();
        }
        function queueWindow() {
            if (virtualHome && !windowFrame && !paused && !destroyed) windowFrame = requestFrame(syncWindow);
        }
        function invalidateGeometry() {
            prepareGlass(currentBackdrop);
            navigationRows.forEach(function (row) { row.geometry = null; });
            queueWindow();
        }
        function smoothRows() {
            return tvScreen && !html.hasClass('lc-rushing') && !html.hasClass('lc-lite-scroll') && fullMotion();
        }
        function cancelMotion() {
            heroMotion.forEach(function (a) {a.cancel();});
            heroMotion = [];
        }
        function setBrowsing(browse) {
            if (html.hasClass('lc-browsing') === browse) return;
            var panel = content[0], hero = html.find('.lc-hero')[0], text = html.find('.lc-hero__content')[0];
            var flip = wideHome() && tvScreen && hero && hero.animate && text && text.animate && panel && panel.animate &&
                started && !paused && !html.hasClass('lc-lite-scroll') && fullMotion();
            cancelMotion();
            if (!flip) {
                html.toggleClass('lc-browsing',browse);
                prepareGlass(currentBackdrop);
                return;
            }
            html.addClass('lc-composite');
            var before = text.getBoundingClientRect(), y = panel.getBoundingClientRect().top, height = hero.offsetHeight;
            html.toggleClass('lc-browsing',browse);
            prepareGlass(currentBackdrop);
            var after = text.getBoundingClientRect(), delta = y - panel.getBoundingClientRect().top, nextHeight = hero.offsetHeight;
            if (!delta || !nextHeight || !height) return;
            function play(node,from) {
                heroMotion.push(node.animate([{transform:from},{transform:'none'}],{duration:350,easing:'ease'}));
            }
            // Only the background scales. The text is a sibling, so glyphs stay undistorted.
            try {
                play(panel,'translateY('+delta+'px)');
                var frames = html.find('.lc-hero__frames')[0];
                if (frames && frames.animate) play(frames,'scaleY('+(height/nextHeight)+')');
                play(text,'translateY('+(before.top-after.top)+'px) scale('+(browse ? 1.13 : .885)+')');
            } catch (ignore) {cancelMotion();}
        }
        function stopPerformance() {
            stopMeter();
            cancelMotion();
            discardGlass();
            cancelFrame(windowFrame); windowFrame = 0;
            clearTimeout(movingTimer);
            html.removeClass('lc-rushing');
            recentArt = [];
            cancelArt();
        }
        // Sample once at low resolution, without reading pixels from cross-origin images.
        var glassFrame = 0, navCanvas, lightCanvas;
        function discardGlass() {
            cancelFrame(glassFrame); glassFrame = 0;
            if (navCanvas) navCanvas.remove();
            if (lightCanvas) lightCanvas.remove();
            navCanvas = lightCanvas = null;
            navBar.removeClass('lc-sampled');
            html.removeClass('lc-soft-light');
        }
        function prepareGlass(url) {
            if (!tvScreen || !window.requestAnimationFrame || !document.createElement) return;
            cancelFrame(glassFrame);
            glassFrame = requestFrame(function () {
                glassFrame = 0;
                if (destroyed || paused || !wideHome() || url !== currentBackdrop || editorClose) return;
                var img, nav = navBar[0], hero = html.find('.lc-hero')[0];
                recentArt.some(function (entry) {if (entry.src === url) img = entry; return !!img;});
                if (!img || !img.naturalWidth || !img.naturalHeight || !setting('lc_glass_blur') || !hero || !nav ||
                    !hero.offsetHeight || !nav.offsetWidth || !nav.offsetHeight) {discardGlass(); return;}
                try {
                    var w = hero.offsetWidth, h = hero.offsetHeight, nw = nav.offsetWidth, nh = nav.offsetHeight;
                    var scale = Math.max(w/img.naturalWidth,h/img.naturalHeight);
                    var dw = img.naturalWidth*scale, dh = img.naturalHeight*scale;
                    var canvas = navCanvas || document.createElement('canvas');
                    canvas.width = Math.ceil(nw/10)+6; canvas.height = Math.ceil(nh/10)+6;
                    var ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#09111e';
                    ctx.fillRect(0,0,canvas.width,canvas.height);
                    ctx.drawImage(img,3+(nw-dw)/20,3+((h-dh)*.25-nav.offsetTop)/10,dw/10,dh/10);
                    var shade = ctx.createLinearGradient(0,0,canvas.width,0);
                    shade.addColorStop(0,'rgba(3,9,18,.83)');
                    shade.addColorStop(.7,'rgba(6,15,32,.43)');
                    shade.addColorStop(1,'rgba(6,15,32,.32)');
                    ctx.fillStyle = shade; ctx.fillRect(0,0,canvas.width,canvas.height);
                    if (!navCanvas) {
                        navCanvas = canvas;
                        canvas.className = 'lc-nav-sample';
                        canvas.setAttribute('aria-hidden','true');
                        nav.insertBefore(canvas,nav.firstChild);
                        navBar.addClass('lc-sampled');
                    }
                    if (html.hasClass('lc-light')) {
                        if (!lightCanvas) {
                            lightCanvas = document.createElement('canvas');
                            lightCanvas.width = 32; lightCanvas.height = 16;
                            lightCanvas.className = 'lc-light-sample';
                            lightCanvas.setAttribute('aria-hidden','true');
                            html.find('.lc-hero__shade')[0].appendChild(lightCanvas);
                        }
                        lightCanvas.getContext('2d').drawImage(img,0,0,32,16);
                        html.addClass('lc-soft-light');
                    }
                } catch (ignore) {discardGlass();}
            });
        }
