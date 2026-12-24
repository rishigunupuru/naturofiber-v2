# NaturoFiber website (rebuild, preview)

New light-theme site built around the approved logo. This copy is a preview and is hidden from search engines. The production site is www.naturofiber.com.

## How the pages are made

The pages in the top folder (`index.html` and the others) are generated. To change a page:

1. Edit its source in `_build/pages/`. Shared pieces such as the animated laminate are in `_build/partials/`. The header and footer are in `_build/build.py`.
2. Run `python _build/build.py`.

Styles are in `css/site.css` and the script is in `js/main.js`. The logo files in `assets/logo/` are written by `python _build/make_logo.py` (needs the `fonttools` package and the Liberation Sans font).

## Before going live

- Set `PREVIEW = False` in `_build/build.py` and rebuild, so search engines can index the site and a sitemap is written.
- Add the `CNAME` file for www.naturofiber.com.
