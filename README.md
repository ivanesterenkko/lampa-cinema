# Lampa Cinema

Lampa Cinema adds a film and series catalogue with a large backdrop, information about the selected title and rows of real posters. It uses Lampa's built-in TMDB source and opens standard Lampa cards, so playback remains in the normal Lampa workflow. A continue-watching row appears when Lampa has eligible history.

## Install

In Lampa, open **Settings → Extensions → Add plugin** and enter the short TV-friendly URL:

```text
https://is.gd/lampacinema
```

Direct GitHub Pages URL:

```text
https://ivanesterenkko.github.io/lampa-cinema/lampa-cinema.js
```

Restart Lampa, then select **Lampa Cinema** in the side menu.

## Compatibility

- ES5 syntax for older Smart TV webviews.
- Remote-control navigation through Lampa's `Controller` and `Navigator` APIs.
- Namespaced styles and component IDs.
- No changes to Lampa sources, player, search, favourites or installed extensions.
- No direct video sources are bundled.

The plugin has automated tests and was exercised in a browser with a Lampa build: catalogue loading, directional navigation, horizontal and vertical scrolling, opening a standard film card and returning to the selected title. A physical TCL television and the user's particular extensions were not available, so final compatibility and playback need verification on the target TV.

## Development

```bash
npm test
```

## License

MIT
