"""Builds the NaturoFiber pages.

Run from anywhere:   python _build/build.py
It reads each file in _build/pages/, wraps it in the shared header and footer,
and writes the finished page to the top folder of the site.

Each page file starts with three lines:
    title: ...
    description: ...
    ---
followed by the page's own HTML. {{name}} pulls in _build/partials/name.html.
Two optional lines may sit above the ---:
    css: technology        (adds css/technology.css to that page)
    js: technology         (adds js/technology.js to that page)

To build one page only:   python _build/build.py technology
"""
import html
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SITE = 'https://www.naturofiber.com/'

# Set to False only when the founders approve the site for the real domain.
PREVIEW = True

# GitHub Pages shows 404.html at whatever address was asked for, so that one page
# needs full paths. The preview lives in a sub-folder; the real domain does not.
BASE_PATH = '/naturofiber-v2/' if PREVIEW else '/'

NAV = [
    ('technology.html', 'Technology'),
    ('products.html', 'Products'),
    ('applications.html', 'Applications'),
    ('facilities.html', 'Facilities'),
    ('about.html', 'About'),
]

ORG = json.dumps({
    '@context': 'https://schema.org',
    '@type': 'Organization',
    'name': 'NaturoFiber Private Limited',
    'url': SITE,
    'logo': SITE + 'assets/logo/naturofiber-logo.svg',
    'email': 'naturofiberbits@gmail.com',
    'description': 'Natural-fibre and hybrid fibre-reinforced polymer composites for structural applications.',
    'address': {
        '@type': 'PostalAddress',
        'streetAddress': 'W-23, BITS Pilani Campus, Vidya Vihar',
        'addressLocality': 'Pilani',
        'postalCode': '333031',
        'addressRegion': 'Rajasthan',
        'addressCountry': 'IN',
    },
}, separators=(',', ':'))


def layout(name, title, description, body, css='', js=''):
    url = SITE if name == 'index.html' else SITE + name
    title = html.escape(title, quote=True)
    description = html.escape(description, quote=True)
    nav = ''.join(
        '<a href="%s"%s>%s</a>' % (href, ' aria-current="page"' if href == name else '', label)
        for href, label in NAV)
    robots = '<meta name="robots" content="noindex, nofollow">\n' if (PREVIEW or name == '404.html') else ''
    page_css = '<link rel="stylesheet" href="css/%s.css">\n' % css if css else ''
    page_js = '<script src="js/%s.js"></script>\n' % js if js else ''
    return f'''<!DOCTYPE html>
<html lang="en-IN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<script>document.documentElement.className = 'js';</script>
<title>{title}</title>
<meta name="description" content="{description}">
{robots}<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="NaturoFiber">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{description}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}assets/img/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#ffffff">
<link rel="icon" type="image/svg+xml" href="assets/logo/favicon.svg">
<link rel="preload" href="assets/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="css/site.css">
{page_css}<script type="application/ld+json">{ORG}</script>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
<header class="site-header">
  <div class="wrap">
    <a class="brand" href="index.html"><img src="assets/logo/naturofiber-logo.svg" alt="NaturoFiber home" width="228" height="38"></a>
    <button class="menu-btn" id="menu-btn" type="button" aria-expanded="false" aria-controls="nav" aria-label="Open menu">
      <svg class="i-open" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true"><path d="M3 6h16M3 11h16M3 16h16" stroke="currentColor" stroke-width="2" fill="none"/></svg>
      <svg class="i-close" width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" style="display:none"><path d="M5 5l12 12M17 5L5 17" stroke="currentColor" stroke-width="2" fill="none"/></svg>
    </button>
    <nav class="nav" id="nav" aria-label="Main">{nav}<a class="btn" href="contact.html"{' aria-current="page"' if name == 'contact.html' else ''}>Contact us</a></nav>
  </div>
</header>
<main id="main">
{body}
</main>
<footer class="site-footer">
  <div class="wrap">
    <div class="braid" aria-hidden="true"></div>
    <div class="footer-grid">
      <div>
        <img src="assets/logo/naturofiber-logo.svg" alt="NaturoFiber" width="240" height="40" loading="lazy">
        <address>NaturoFiber Private Limited<br>W-23, BITS Pilani Campus, Vidya Vihar, Pilani, Chirawa, <span class="nowrap">Jhunjhunu &ndash; 333031</span>, Rajasthan, India</address>
      </div>
      <nav aria-label="Footer">
        <h2>Pages</h2>
        <ul><li><a href="index.html">Home</a></li>{''.join('<li><a href="%s">%s</a></li>' % n for n in NAV)}<li><a href="contact.html">Contact</a></li></ul>
      </nav>
      <div>
        <h2>Write to us</h2>
        <ul><li><a href="mailto:naturofiberbits@gmail.com">naturofiberbits<wbr>@gmail.com</a></li></ul>
        <p class="muted">Incubated at PIEDS, BITS Pilani.</p>
      </div>
    </div>
    <p class="legal"><span>&copy; <span id="year">2026</span> NaturoFiber Private Limited</span><span>Pilani, Rajasthan, India</span></p>
  </div>
</footer>
<script src="js/main.js" onerror="document.documentElement.classList.remove('js')"></script>
{page_js}</body>
</html>
'''


def partial(match):
    with open(os.path.join(HERE, 'partials', match.group(1) + '.html'), encoding='utf-8') as f:
        return f.read().strip()


def main():
    pages = sorted(p for p in os.listdir(os.path.join(HERE, 'pages')) if p.endswith('.html'))
    only = [a if a.endswith('.html') else a + '.html' for a in sys.argv[1:]]
    for name in (only or pages):
        with open(os.path.join(HERE, 'pages', name), encoding='utf-8') as f:
            head, body = f.read().split('\n---\n', 1)
        meta = dict(line.split(': ', 1) for line in head.strip().splitlines())
        body = re.sub(r'\{\{([a-z0-9-]+)\}\}', partial, body)
        with open(os.path.join(ROOT, name), 'w', encoding='utf-8', newline='\n') as f:
            page = layout(name, meta['title'], meta['description'], body.strip(), meta.get('css', ''), meta.get('js', ''))
            if name == '404.html':
                page = re.sub(r'(href|src)="(?!https?:|mailto:|data:|#|/)', r'\1="' + BASE_PATH, page)
            f.write(page)
        print('built', name)
    with open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8', newline='\n') as f:
        f.write('User-agent: *\nDisallow: /\n' if PREVIEW else 'User-agent: *\nAllow: /\nDisallow: /_build/\nSitemap: %ssitemap.xml\n' % SITE)
    if not PREVIEW:
        urls = ''.join('<url><loc>%s</loc></url>' % (SITE if p == 'index.html' else SITE + p) for p in pages if p != '404.html')
        with open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8', newline='\n') as f:
            f.write('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">%s</urlset>\n' % urls)


if __name__ == '__main__':
    main()
