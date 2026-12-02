# Superweld website copy

This folder contains a static snapshot of the public pages at https://www.superweld.in/, captured on December 2, 2026. The snapshot contains 218 HTML pages. It uses the original rendered HTML, styles, images, and browser-side scripts. Internal links point to the local copies.

## Run locally

From this folder, run:

```bash
python3 -m http.server 4321 --bind 127.0.0.1
```

Open http://127.0.0.1:4321/ in a browser.

The folder is a front-end snapshot. The WordPress admin, database, contact form delivery, WooCommerce cart and checkout, and live search APIs require their original services. Videos and certain third-party resources require an internet connection.

The live source returned 404 for several legacy theme resources, including an accordion script and old font and image references. The static copy preserves the source markup and its original fallbacks.
