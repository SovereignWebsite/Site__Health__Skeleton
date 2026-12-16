"""Rebuild Skeleton's own menu (the local navigation under the health family bar) in every page header.
The menu is Skeleton's entry in site/family/family.json ("menu"), copied byte for byte from Site__Health;
this script never edits the family files. Run it after copying a new family.json; tests/local-nav.test.mjs checks the result.
"""
from pathlib import Path
from html import escape
import json, re

root = Path(__file__).resolve().parents[1]
site = root / 'site'
family = json.loads((site / 'family/family.json').read_text())
menu = next(s for s in family['sites'] if s['id'] == 'skeleton')['menu']
for page in sorted(site.rglob('*.html')):
    source = page.read_text()
    path = '/' + page.relative_to(site).as_posix().removesuffix('index.html')
    if 'data-health-family' not in source:
        continue
    def link(pair, clinic=False):
        title, url = pair
        if not re.fullmatch(r'/(?!/)[a-z0-9/?=.-]*|https://(?:platform\.)?health\.sovereignweb\.site/[a-z/#-]+', url):
            raise ValueError(url)
        if url.startswith('/') and not (site / url.split('?')[0].strip('/') / 'index.html').is_file():
            raise ValueError(url)
        active = ' aria-current="page"' if path == url else ''
        attr = ' class="clinic"' if clinic else ''
        suffix = ' <span aria-hidden="true">↗</span>' if clinic else ''
        return f'<a{attr} href="{escape(url)}"{active}>{escape(title)}{suffix}</a>'
    html = '<nav class="own local-links" aria-label="This site">' + ''.join(link(p) for p in menu['links']) + '</nav>'
    if menu.get('clinic'):
        html += '\n  ' + link(menu['clinic'], True)
    def replace_header(match):
        header = re.sub(r'\s*<a class="clinic".*?</a>', '', match[0], flags=re.S)
        pattern = r'<nav (?:class="own(?: local-links)?"|aria-label="Main")[^>]*>.*?</nav>'
        if re.search(pattern, header, re.S):
            return re.sub(pattern, lambda _: html, header, count=1, flags=re.S)
        return header.replace('</header>', '  ' + html + '\n</header>')
    if re.search(r'<header class="(?:top|mast)(?: guide-head)?">', source):
        source = re.sub(r'<header class="(?:top|mast)(?: guide-head)?">.*?</header>', replace_header, source, count=1, flags=re.S)
    else:
        # Pages with their own app header (the atlases, design studies, /padel/): a slim strip under the family bar.
        strip = '<nav class="local-strip" aria-label="This site"><a class="name" href="/">Skeleton</a>' + html.removeprefix('<nav class="own local-links" aria-label="This site">')
        source = re.sub(r'\n?<nav class="local-strip" aria-label="This site">.*?</nav>', '', source, count=1, flags=re.S)
        source = source.replace('data-health-family></nav>', 'data-health-family></nav>\n' + strip, 1)
    if 'assets/local-nav.css' not in source:
        source = source.replace('</head>', '<link rel="stylesheet" href="/assets/local-nav.css">\n</head>', 1)
    page.write_text(source)
