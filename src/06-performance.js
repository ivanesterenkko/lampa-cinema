        // Keep TV navigation nodes stable. Only poster requests follow the viewport.
        var windowFrame = 0, queuedPosters = false, posterJobs = [], activePosters = [];
        var metrics = {last:0, input:0, wait:0, frame:0, hits:0};
        var recentArt = [], activeBackdrop, heroMotion = [], movingTimer;
        function requestFrame(fn) { return window.requestAnimationFrame(fn); }
        function cancelFrame(id) { if (id && window.cancelAnimationFrame) window.cancelAnimationFrame(id); }
        function nowMs() { return window.performance && window.performance.now ? window.performance.now() : Date.now(); }
        function fullMotion() {
            return setting('lc_glass_motion') && !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
        }
        var timingLog = [], peakWork = null;
        function measureStart() { return metrics.node ? nowMs() : null; }
        function measureEnd(name,start) {
            if (start === null || !metrics.node) return;
            var duration = Math.round(nowMs()-start);
            if (!peakWork || peakWork.ms < duration) peakWork = {name:name,ms:duration};
            if (duration >= 34) {
                timingLog.push(name + ' · ' + duration + ' мс');
                if (timingLog.length > 12) timingLog.shift();
            }
        }
        function stopMeter() {
            peakWork = null;
            cancelFrame(metrics.frame);
            metrics.frame = metrics.last = metrics.input = 0;
            if (metrics.node) { metrics.node.remove(); metrics.node = null; }
        }
        function startMeter() {
            if (metrics.node || !window.requestAnimationFrame || !Lampa.Storage || !Lampa.Storage.get('lc_meter',false) || paused || destroyed) return;
            metrics.node = $('<div class="lc-meter">Cinema · …</div>');
            $('body').append(metrics.node);
            var count = 0, elapsed = 0, slow = 0, longest = 0, nodes, nextCount = 0;
            function sample() {
                if (!metrics.node || destroyed || paused) return;
                var now = nowMs(), dt = now - metrics.last;
                if (metrics.input) {metrics.wait = Math.round(now - metrics.input); metrics.input = 0;}
                if (metrics.last && dt > 0 && !document.hidden) {
                    count++; elapsed += dt; longest = Math.max(longest,dt);
                    if (dt > 34) slow++;
                    if (elapsed >= 1000) {
                        var root = html[0], heap = window.performance && window.performance.memory;
                        if (now >= nextCount) {
                            nodes = root && root.getElementsByTagName ? root.getElementsByTagName('*').length : '—';
                            nextCount = now + 5000;
                        }
                        metrics.node.text(Math.round(1000*count/elapsed) + ' FPS · ' + (elapsed/count).toFixed(1) +
                            ' мс · Макс: ' + Math.round(longest) + ' мс · >34 мс: ' + slow + ' · Ввод → кадр: ' + (metrics.wait || '—') + ' мс' +
                            (peakWork ? ' · ' + peakWork.name + ': ' + peakWork.ms + ' мс' : '') + ' · DOM: ' + nodes + ' · Постеры: ' + activePosters.length + '/' + posterJobs.length +
                            ' · Кеш: ' + cacheHits + ' + ' + metrics.hits + (heap && heap.usedJSHeapSize ? ' · JS: ' + Math.round(heap.usedJSHeapSize/1048576) + ' МБ' : ''));
                        peakWork = null;
                        count = elapsed = slow = longest = 0;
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
        function clearPosters() {
            posterJobs = [];
            activePosters.slice().forEach(function (job) {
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
            var closeJob = job.close;
            node.onload = node.onerror = function () {closeJob(false);};
            job.timer = setTimeout(function () {
                if (done) return;
                job.close(true);
                if (node.removeAttribute) node.removeAttribute('src');
                // One retry behind fresh requests, never an infinite loop on a dead host.
                if (!job.retried) {
                    job.retried = true;
                    posterJobs.push(job);
                }
                pumpPosters();
            },15000);
            node.loading = 'eager';
            node.decoding = 'async';
            node.src = job.url;
        }
        // A held D-pad key changes the target, not the queue. Choose only when a slot opens.
        function nextPoster() {
            var row = navigationRows[rowIndex], best = 0, score = Infinity;
            if (row) {
                for (var i = 0; i < posterJobs.length; i++) {
                    var job = posterJobs[i];
                    if (job.row !== row) continue;
                    var delta = job.index - columnIndex;
                    var rank = Math.abs(delta) + (delta * row.posterDirection < 0 ? 5 : 0) + (job.retried ? 12 : 0);
                    if (rank < score) { score = rank; best = i; }
                    if (!score) break;
                }
            }
            return posterJobs.splice(best,1)[0];
        }
        function pumpPosters() {
            if (destroyed || paused || editorClose) return;
            while (activePosters.length < 4 && posterJobs.length) startPoster(nextPoster());
        }
        function syncWindow() {
            windowFrame = 0;
            if (!queuedPosters || destroyed || paused || editorClose) return;
            var center = Math.max(0,rowIndex);
            var low = Math.max(0,center-1), high = Math.max(3,center+2);
            if (!wideHome()) {low = 0; high = navigationRows.length-1;}
            for (var i=low; i<=high && i<navigationRows.length; i++) loadPosters(navigationRows[i]);
            pumpPosters();
        }
        function queueWindow() {
            if (queuedPosters && !windowFrame && !paused && !destroyed) windowFrame = requestFrame(syncWindow);
        }
        function invalidateGeometry() {
            prepareGlass(currentBackdrop);
            navigationRows.forEach(function (row) { row.geometry = null; });
            queueWindow();
        }
        function cancelMotion() {
            heroMotion.forEach(function (a) {a.cancel();});
            heroMotion = [];
        }
        function setBrowsing(browse) {
            if (html.hasClass('lc-browsing') === browse) return;
            var panel = content[0], hero = part('.lc-hero')[0], text = part('.lc-hero__content')[0];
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
                var frames = part('.lc-hero__frames')[0];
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
        var glassFrame = 0, navCanvas, lightCanvas, glassStamp;
        function discardGlass() {
            cancelFrame(glassFrame); glassFrame = 0;
            if (navCanvas) navCanvas.remove();
            if (lightCanvas) lightCanvas.remove();
            glassStamp = navCanvas = lightCanvas = null;
            navBar.removeClass('lc-sampled');
            html.removeClass('lc-soft-light');
        }
        function prepareGlass(url) {
            if (!tvScreen || !window.requestAnimationFrame || !document.createElement) return;
            cancelFrame(glassFrame);
            glassFrame = requestFrame(function () {
                glassFrame = 0;
                if (destroyed || paused || !wideHome() || url !== currentBackdrop || editorClose) return;
                var img, nav = navBar[0], hero = part('.lc-hero')[0];
                recentArt.some(function (entry) {if (entry.src === url) img = entry; return !!img;});
                if (!img || !img.naturalWidth || !img.naturalHeight || !setting('lc_glass_blur') || !hero || !nav ||
                    !hero.offsetHeight || !nav.offsetWidth || !nav.offsetHeight) {discardGlass(); return;}
                try {
                    var w = hero.offsetWidth, h = hero.offsetHeight, nw = nav.offsetWidth, nh = nav.offsetHeight;
                    var top = nav.offsetTop;
                    var stamp = [w,h,nw,nh,top,html.hasClass('lc-light'),url].join('|');
                    if (stamp === glassStamp && navCanvas) return;
                    var start = measureStart();
                    var scale = Math.max(w/img.naturalWidth,h/img.naturalHeight);
                    var dw = img.naturalWidth*scale, dh = img.naturalHeight*scale;
                    var canvas = navCanvas || document.createElement('canvas');
                    canvas.width = Math.ceil(nw/10)+6; canvas.height = Math.ceil(nh/10)+6;
                    var ctx = canvas.getContext('2d');
                    ctx.fillStyle = '#09111e';
                    ctx.fillRect(0,0,canvas.width,canvas.height);
                    ctx.drawImage(img,3+(nw-dw)/20,3+((h-dh)*.25-top)/10,dw/10,dh/10);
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
                            part('.lc-hero__shade')[0].appendChild(lightCanvas);
                        }
                        lightCanvas.getContext('2d').drawImage(img,0,0,32,16);
                        html.addClass('lc-soft-light');
                    }
                    glassStamp = stamp;
                    measureEnd('Стекло',start);
                } catch (ignore) {discardGlass();}
            });
        }
