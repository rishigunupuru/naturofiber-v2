# NaturoFiber website (rebuild, preview)

New light-theme site built around the approved logo. This copy is a preview and is hidden from search engines. The production site is www.naturofiber.com.

## Pages

Home, Technology, Products, Applications, Facilities, About, Contact, and a "page not found" page.

## How the pages are made

The pages in the top folder (`index.html` and the others) are generated. To change a page:

1. Edit its source in `_build/pages/`. Shared pieces (the contact band, the animated laminate, the industry picker script) are in `_build/partials/`. The header and footer are in `_build/build.py`.
2. Run `python _build/build.py` to rebuild every page, or `python _build/build.py products` to rebuild one.

Each page source starts with a few lines (`title:`, `description:`, and optionally `css:` and `js:`), then a line `---`, then the page's HTML.

## Where things are

| What | Where |
|---|---|
| Shared styles (colours, type, header, footer, buttons) | `css/site.css` |
| Styles for one page | `css/<page>.css`, switched on by a `css:` line in that page's source |
| Shared script (phone menu) | `js/main.js` |
| Script for one page | `js/<page>.js`, switched on by a `js:` line in that page's source |
| Logo files | `assets/logo/`, written by `python _build/make_logo.py` (needs the `fonttools` package and the Liberation Sans font) |
| Photos and drawings | `assets/img/` |
| Typeface (Archivo, open licence) | `assets/fonts/` |

## Contact form

The form opens the visitor's email app until a Web3Forms access key is added. To make it send directly, paste the key between the quotes after `WEB3FORMS_KEY` near the top of `js/contact.js`. No rebuild is needed.

## Before going live

- Set `PREVIEW = False` in `_build/build.py` and rebuild, so search engines can index the site, a sitemap is written, and the "page not found" page uses the real domain's paths.
- Add the `CNAME` file for www.naturofiber.com.
- Add the Web3Forms key (see above).
