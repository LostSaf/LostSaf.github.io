"""Give every script and stylesheet a version, so a visitor's browser never mixes old
and new files after an update. GitHub Pages lets browsers reuse a file for ten minutes,
so without this a fresh index.html can run next to a stale director.js.

The version is a hash of the code, so it only changes when the code does. An import map
sends every module import to the versioned file. Run it before pushing:

    python stamp.py
"""
import hashlib
import json
import pathlib
import re

root = pathlib.Path(__file__).resolve().parent
files = sorted([*root.glob('js/**/*.js'), *root.glob('css/*.css')])
h = hashlib.sha1()
for f in files:
    h.update(f.relative_to(root).as_posix().encode())
    h.update(f.read_bytes())
v = h.hexdigest()[:8]

mods = [f.relative_to(root).as_posix() for f in files if f.suffix == '.js']
imports = {f'./{m}': f'./{m}?v={v}' for m in mods}
block = '\n'.join([
    '<!-- stamp: run python stamp.py before pushing -->',
    f'<link rel="stylesheet" href="css/site.css?v={v}">',
    f'<link rel="stylesheet" href="css/print.css?v={v}" media="print">',
    '<script type="importmap">',
    json.dumps({'imports': imports}, indent=1),
    '</script>',
    f'<script type="module" src="js/app.js?v={v}"></script>',
    '<!-- /stamp -->',
])

page = root / 'index.html'
t = page.read_text(encoding='utf-8')
t, n = re.subn(r'<!-- stamp: .*?<!-- /stamp -->', lambda m: block, t, flags=re.S)
if not n:
    first = '<link rel="stylesheet" href="css/site.css">\n<link rel="stylesheet" href="css/print.css" media="print">\n<script type="module" src="js/app.js"></script>'
    assert first in t, 'could not find the stylesheet and script tags in index.html'
    t = t.replace(first, block)
page.write_text(t, encoding='utf-8', newline='\n')
print('stamped', v, len(mods), 'modules')
