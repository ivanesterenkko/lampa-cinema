# Lampa Cinema

Lampa Cinema adds an Apple TV-inspired catalogue screen to Lampa. It uses Lampa's built-in TMDB source and opens standard Lampa cards, so existing playback, online-source and TorrServer extensions remain in control of playback.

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

The plugin is tested with automated Lampa API mocks and a browser smoke test. A physical TCL television is not part of the automated test environment, so final device verification must be done on the target TV.

## Development

```bash
npm test
```

## License

MIT
