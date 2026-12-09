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

    function openCard(card, type) {
        if (!card || !card.id) return;
        Lampa.Activity.push({ component: 'full', id: card.id, method: kind(card, type), source: card.source || 'tmdb', card: card, cinema_origin: true });
    }

    function openCollection(row) {
        Lampa.Activity.push({ component: ID, title: row.title, cinema_page: 'browse', cinema_path: row.path, cinema_type: row.type, cinema_masterpieces: !!row.masterpieces, page: 1 });
    }

