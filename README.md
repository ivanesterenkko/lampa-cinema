# Lampa Cinema

Lampa Cinema adds a featured-film carousel and rows of film and series artwork. The on-screen navigation opens Lampa's existing film, series, favourite and search screens. The home catalogue uses Lampa's TMDB source and standard Lampa cards, so playback remains in the normal Lampa workflow. A continue-watching row appears when Lampa has eligible history; a progress bar is displayed for films when Lampa supplies a usable value.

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

The plugin has automated tests and was exercised in a browser with a Lampa build: featured carousel, catalogue loading, directional navigation, scrolling, search, favourites, full-category and film-card opening, and focus restoration. A physical TCL television and the user's particular extensions were not available, so final compatibility and playback need verification on the target TV.

## Development

```bash
npm test
```

## License

MIT
