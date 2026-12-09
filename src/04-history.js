    function continueTimelineIndex() {
        var timeline = Lampa.Timeline;
        if (!timeline || !timeline.filename || !timeline.link || !Lampa.Storage || !Lampa.Storage.get) return null;
        try {
            var entries = Lampa.Storage.get(timeline.filename(), {}), index = {};
            if (!entries || typeof entries !== 'object') return index;
            Object.keys(entries).forEach(function (key) {
                var entry = entries[key];
                if (!entry || typeof entry !== 'object') return;
                var id = typeof entry.card + ':' + String(entry.card), group = index[id] || (index[id] = {});
                if (!group.any || (Number(entry.updated) || 0) > (Number(group.any.updated) || 0)) group.any = entry;
                if (entry.season != null && entry.episode != null && /^\d+$/.test(String(entry.season)) && /^\d+$/.test(String(entry.episode)) && (!group.series || (Number(entry.updated) || 0) > (Number(group.series.updated) || 0))) group.series = entry;
            });
            return index;
        } catch (ignore) { return null; }
    }
    function continueDetails(card, timelineIndex) {
        var result = { progress: 0, season: null, episode: null, time: 0, duration: 0 }, timeline = Lampa.Timeline;
        if (!timeline) return result;
        var series = kind(card, 'movie') === 'tv', latest = null;
        try {
            if (timeline.filename && timeline.link && Lampa.Storage && Lampa.Storage.get) {
                var link = timeline.link(card, 0, 0), entries = timelineIndex ? null : Lampa.Storage.get(timeline.filename(), {});
                if (link && link.card && timelineIndex) {
                    var group = timelineIndex[typeof link.card + ':' + String(link.card)];
                    latest = group && (series ? group.series : group.any) || null;
                } else if (link && link.card && entries && typeof entries === 'object') Object.keys(entries).forEach(function (key) {
                    var entry = entries[key];
                    if (!entry || typeof entry !== 'object' || entry.card !== link.card) return;
                    if (series && (entry.season == null || entry.episode == null || !/^\d+$/.test(String(entry.season)) || !/^\d+$/.test(String(entry.episode)))) return;
                    if (!latest || (Number(entry.updated) || 0) > (Number(latest.updated) || 0)) latest = entry;
                });
            }
            if (!latest && !series && timeline.watched && card.original_title) {
                var value = timeline.watched(card, true);
                latest = typeof value === 'number' ? { percent: value } : value;
            }
            if (!latest && series && Lampa.Storage && Lampa.Storage.get && Lampa.Utils && Lampa.Utils.hash) {
                var history = Lampa.Storage.get('online_watched_last', {}), remembered = history && history[Lampa.Utils.hash(card.original_name || card.original_title || '')];
                if (remembered && /^\d+$/.test(String(remembered.season)) && /^\d+$/.test(String(remembered.episode))) {
                    result.season = Number(remembered.season); result.episode = Number(remembered.episode);
                    if (timeline.watchedEpisode) latest = timeline.watchedEpisode(card, result.season, result.episode, true);
                }
            }
            if (latest) {
                if (series && latest.season != null && latest.episode != null) { result.season = Number(latest.season); result.episode = Number(latest.episode); }
                result.progress = Math.max(0, Math.min(100, Number(latest.percent) || 0));
                result.time = Math.max(0, Number(latest.time) || 0); result.duration = Math.max(0, Number(latest.duration) || 0);
            }
        } catch (ignore) {}
        return result;
    }
    function continueCaption(info) {
        var parts = [];
        if (info.season != null && info.episode != null && isFinite(info.season) && isFinite(info.episode)) parts.push('Сезон ' + info.season + ' · Серия ' + info.episode);
        var remaining = info.duration > info.time && info.time > 0 ? Math.ceil((info.duration - info.time) / 60) : 0;
        if (remaining > 0) parts.push('Осталось ' + (remaining >= 60 ? Math.floor(remaining / 60) + ' ч ' : '') + (remaining % 60 ? remaining % 60 + ' мин' : ''));
        else if (info.time > 0) parts.push('Просмотрено ' + Math.max(1, Math.floor(info.time / 60)) + ' мин');
        return parts.join('  ·  ');
    }

    function creditsStorageKey() {
        try { return 'lc_completed_credits_' + (Lampa.Timeline && Lampa.Timeline.filename ? Lampa.Timeline.filename() : 'default'); }
        catch (ignore) { return 'lc_completed_credits_default'; }
    }
    function creditsCompleted() {
        try {
            var saved = Lampa.Storage && Lampa.Storage.get ? Lampa.Storage.get(creditsStorageKey(), {}) : {};
            return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
        } catch (ignore) { return {}; }
    }
    function setCreditsCompleted(key, completed) {
        if (!key || !Lampa.Storage || !Lampa.Storage.set) return;
        try {
            var old = creditsCompleted(), next = {};
            Object.keys(old).forEach(function (item) { if (item !== key) next[item] = old[item]; });
            if (completed) next[key] = Date.now();
            Lampa.Storage.set(creditsStorageKey(), next);
        } catch (ignore) {}
    }
    function isFinalSeriesEpisode(card, season, episode) {
        if (!card || !card.last_episode_to_air || card.next_episode_to_air) return false;
        var status = String(card.status || '').toLowerCase(), last = card.last_episode_to_air;
        return (status === 'ended' || status === 'canceled' || status === 'cancelled') && season != null && episode != null && last.season_number != null && last.episode_number != null && Number(season) === Number(last.season_number) && Number(episode) === Number(last.episode_number);
    }
    function continueIsComplete(card, info, completed) {
        var key;
        try { key = Lampa.Timeline && Lampa.Timeline.link && Lampa.Timeline.link(card, 0, 0); } catch (ignore) {}
        if (key && key.card && completed[key.card]) return true;
        if (info.progress < 100) return false;
        return kind(card, 'movie') !== 'tv' || isFinalSeriesEpisode(card, info.season, info.episode);
    }
    function setupCreditsTracking() {
        var player = Lampa.Player, video = Lampa.PlayerVideo, session = null;
        if (!player || !player.listener || !player.listener.follow || !video || !video.listener || !video.listener.follow) return;
        player.listener.follow('start', function (data) {
            session = null;
            try {
                if (!data || data.iptv || !inCinemaContext() || !data.timeline || typeof data.timeline.card !== 'string') return;
                var meta = data.timeline, match = meta.card.match(/(?:^|_)(movie|tv)_\d+$/);
                if (!match) return;
                var completed = creditsCompleted();
                if (completed[meta.card]) setCreditsCompleted(meta.card, false);
                var segments = data.segments, duration = segments && Number(segments.duration_ms) / 1000;
                if (!segments || !Array.isArray(segments.skip) || !isFinite(duration) || duration <= 0) return;
                var tail = null;
                segments.skip.forEach(function (entry) {
                    var start = Number(entry && entry.start), end = Number(entry && entry.end);
                    if (!isFinite(start) || !isFinite(end) || start < Math.max(30, duration * .55) || end < duration - 15 || end > duration + 2 || start >= end) return;
                    if (!tail || end > tail.end) tail = { start: start, end: end };
                });
                if (tail) session = { key: meta.card, type: match[1], season: meta.season, episode: meta.episode, duration: duration, tail: tail, handled: false };
            } catch (ignore) { session = null; }
        });
        player.listener.follow('destroy', function () { session = null; });
        video.listener.follow('timeupdate', function (event) {
            if (!session || session.handled || !event) return;
            try {
                var duration = Number(event.duration), current = Number(event.current), activeSession = session;
                if (!isFinite(duration) || Math.abs(duration - activeSession.duration) > 2 || !isFinite(current) || current < activeSession.tail.start || current > activeSession.tail.end + 1) return;
                activeSession.handled = true;
                if (activeSession.type === 'movie') { setCreditsCompleted(activeSession.key, true); return; }
                var playlist = Lampa.PlayerPlaylist, next;
                try {
                    if (playlist && playlist.canNext && playlist.canNext() && playlist.get && playlist.position && playlist.next) {
                        var entries = playlist.get(), position = playlist.position();
                        next = entries && entries[position + 1] && entries[position + 1].timeline;
                        if (next && next.card === activeSession.key && /^\d+$/.test(String(next.season)) && /^\d+$/.test(String(next.episode)) && /^\d+$/.test(String(activeSession.season)) && /^\d+$/.test(String(activeSession.episode)) && ((Number(next.season) === Number(activeSession.season) && Number(next.episode) === Number(activeSession.episode) + 1) || (Number(next.season) === Number(activeSession.season) + 1 && Number(next.episode) === 1))) {
                            setTimeout(function () {
                                if (session !== activeSession) return;
                                try { if (playlist.canNext() && playlist.position() === position) playlist.next(); } catch (ignore) {}
                            }, 0);
                            return;
                        }
                    }
                } catch (ignore) {}
                var stack = Lampa.Activity && Lampa.Activity.all ? Lampa.Activity.all() : [];
                for (var i = stack.length - 1; i >= 0; i--) {
                    var card = stack[i] && (stack[i].card || stack[i].movie), linked;
                    if (!card) continue;
                    try { linked = Lampa.Timeline && Lampa.Timeline.link && Lampa.Timeline.link(card, activeSession.season, activeSession.episode); } catch (ignore) {}
                    if (linked && linked.card === activeSession.key && isFinalSeriesEpisode(card, activeSession.season, activeSession.episode)) { setCreditsCompleted(activeSession.key, true); break; }
                }
            } catch (ignore) {}
        });
    }

    function openCard(card, type) {
        if (!card || !card.id) return;
        Lampa.Activity.push({ component: 'full', id: card.id, method: kind(card, type), source: card.source || 'tmdb', card: card, cinema_origin: true });
    }

    function openCollection(row) {
        Lampa.Activity.push({ component: ID, title: row.title, cinema_page: 'browse', cinema_path: row.path, cinema_type: row.type, cinema_masterpieces: !!row.masterpieces, page: 1 });
    }

