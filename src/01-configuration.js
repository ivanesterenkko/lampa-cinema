(function () {
    'use strict';

    var ID = 'lampa_cinema_home';
    var VERSION = '4.21.2';
    var started = false;
    var attempts = 0;
    var GENRES = [
        { title: 'Боевики', movie: 28, tv: 10759 }, { title: 'Приключения', movie: 12, tv: 10759 },
        { title: 'Комедии', movie: 35, tv: 35 }, { title: 'Драмы', movie: 18, tv: 18 },
        { title: 'Детективы', movie: 9648, tv: 9648 }, { title: 'Криминал', movie: 80, tv: 80 },
        { title: 'Фантастика', movie: 878, tv: 10765 }, { title: 'Фэнтези', movie: 14, tv: 10765 },
        { title: 'Ужасы', movie: 27 }, { title: 'Триллеры', movie: 53 },
        { title: 'Мелодрамы', movie: 10749 }, { title: 'Семейные', movie: 10751, tv: 10751 },
        { title: 'Мультфильмы', movie: 16, tv: 16 }, { title: 'Документальные', movie: 99, tv: 99 },
        { title: 'Исторические', movie: 36 }, { title: 'Военные', movie: 10752, tv: 10768 },
        { title: 'ЛГБТ', theme: 'lgbt' }
    ];
    var CATEGORY_ART = {
        'Боевики': ['173,99,91', '<path d="M13 2 4 14h7l-1 8 10-13h-7z"/>'],
        'Приключения': ['132,153,107', '<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'],
        'Комедии': ['191,157,92', '<circle cx="12" cy="12" r="9"/><path d="M8 14c1.2 2.5 6.8 2.5 8 0M8.5 9h.01M15.5 9h.01"/>'],
        'Драмы': ['156,111,137', '<path d="M4 5c2.5 1 5.5 1 8 0 0 7-1 12-4 13-3-1-4-6-4-13zm8 1c2.5 1 5 1 8 0 0 7-1 12-4 13-2-.7-3-2.5-3.5-5"/><path d="M6 9h1m2 0h1m4 1h1m2 0h1M6.5 14c1-.7 2-.7 3 0"/>'],
        'Детективы': ['105,146,153', '<circle cx="10" cy="10" r="6"/><path d="m14.5 14.5 5 5"/>'],
        'Криминал': ['122,130,155', '<path d="M5 8h14v11H5zM9 8V5h6v3M5 12h14M11 12v2h2v-2"/>'],
        'Фантастика': ['102,135,187', '<path d="M12 3c3 2 5 5 5 9l-5 5-5-5c0-4 2-7 5-9zM7 12l-3 3v3l4-1m9-5 3 3v3l-4-1M10 19l2 2 2-2"/><circle cx="12" cy="9" r="1"/>'],
        'Фэнтези': ['145,115,176', '<path d="m12 3 1.7 5.3L19 10l-5.3 1.7L12 17l-1.7-5.3L5 10l5.3-1.7zM18 16v4m-2-2h4"/>'],
        'Ужасы': ['151,101,110', '<path d="M5 20V10a7 7 0 0 1 14 0v10l-3-2-4 2-4-2zM9 11h.01M15 11h.01"/>'],
        'Триллеры': ['136,119,145', '<path d="M12 3 3 20h18zM12 9v5m0 3h.01"/>'],
        'Мелодрамы': ['188,117,131', '<path d="M12 20 4.5 13C.5 8.8 6 3.2 10 7l2 2 2-2c4-3.8 9.5 1.8 5.5 6z"/>'],
        'Семейные': ['170,151,108', '<path d="m3 11 9-7 9 7M5 10v10h14V10M10 20v-6h4v6"/>'],
        'Мультфильмы': ['111,161,167', '<circle cx="12" cy="12" r="9"/><path d="M8 13c1.3 2.8 6.7 2.8 8 0M8.5 9h.01M15.5 9h.01"/>'],
        'Документальные': ['121,151,132', '<rect x="3" y="6" width="13" height="12" rx="2"/><path d="m16 10 5-3v10l-5-3zM7 10h5"/>'],
        'Исторические': ['171,147,113', '<path d="M3 9h18L12 4zM5 20h14M7 9v8m5-8v8m5-8v8M4 17h16"/>'],
        'Военные': ['135,149,112', '<path d="M12 3 4 6v5c0 5 3 8 8 10 5-2 8-5 8-10V6zM12 7v9M8 11h8"/>'],
        'ЛГБТ': ['160,122,166', '<path d="M4 16a8 8 0 0 1 16 0M7 16a5 5 0 0 1 10 0M10 16a2 2 0 0 1 4 0"/>']
    };
    var ROWS = [
        { title: 'Рекомендуем вам', path: '__recommend', type: 'movie' },
        { title: 'Топ-10 сегодня', path: 'trending/all/day', type: 'movie', ranked: true },
        { title: 'Новинки кино', path: 'movie/now_playing', type: 'movie', wide: true },
        { title: 'Выберите настроение', path: '__mood' },
        { title: 'Популярные фильмы', path: 'movie/popular', type: 'movie', wide: true },
        { title: 'Популярные сериалы', path: 'tv/popular', type: 'tv', wide: true },
        { title: 'Шедевры кино', path: 'discover/movie', type: 'movie', masterpieces: true },
        { title: 'Скоро выйдут', path: 'movie/upcoming', type: 'movie', upcoming: true },
        { title: 'Потому что вы смотрели', path: '__because', type: 'movie', wide: true },
        { title: 'Новые серии', path: '__episodes', type: 'tv', wide: true },
        { title: 'Вы остановились на первом сезоне', path: '__first', type: 'tv' },
        { title: 'Добавили, но ещё не смотрели', path: '__later', type: 'movie' },
        { title: 'Фильмы на вечер', path: '__evening', type: 'movie', wide: true, discover: { 'with_runtime.gte': 75, 'with_runtime.lte': 135, 'vote_average.gte': 7, 'vote_count.gte': 400, sort_by: 'popularity.desc' } },
        { title: 'До 90 минут', path: '__short', type: 'movie', discover: { 'with_runtime.gte': 40, 'with_runtime.lte': 90, 'vote_count.gte': 100, sort_by: 'vote_average.desc' } },
        { title: 'Скрытые жемчужины', path: '__gems', type: 'movie', discover: { 'vote_count.gte': 100, 'vote_count.lte': 1500, 'vote_average.gte': 7.5, sort_by: 'vote_average.desc' } }
    ];
    var ICON = '<svg viewBox="0 0 64 64"><rect x="6" y="12" width="52" height="40" rx="9" fill="none" stroke="currentColor" stroke-width="4"/><path d="M25 23l17 9-17 9V23z" fill="currentColor"/></svg>';
    var TABS = [{ id: 'home', title: 'Главная' }, { id: 'search', title: 'Поиск' }, { id: 'categories', title: 'Категории' }, { id: 'movie', title: 'Фильмы' }, { id: 'tv', title: 'Сериалы' }, { id: 'favorite', title: 'Моё' }];

