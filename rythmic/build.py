#!/usr/bin/env python3
"""Build rythmic/dist/rythmic.html: the single offline file, with the piano samples and the art embedded as data URIs.
rythmic/index.html is the editable source; it loads piano/*.mp3 and art/ by path and works when served (python3 -m http.server --directory rythmic)
or published with piano/ and art/ beside it. A copy of Fretwise's build.py without the vendor part (Rythmic has no microphone)."""
import base64, json, os, glob, pathlib
root = pathlib.Path(__file__).parent
src = (root / 'index.html').read_text()
data = {}
for f in sorted(glob.glob(str(root / 'piano' / '*.mp3'))):
    data[os.path.basename(f)[:-4]] = 'data:audio/mpeg;base64,' + base64.b64encode(open(f, 'rb').read()).decode()
art = {os.path.basename(f)[:-5]: 'data:image/webp;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(str(root / 'art' / '*.webp')))}
art.update({'masters/' + os.path.basename(f)[:-4]: 'data:image/png;base64,' + base64.b64encode(open(f, 'rb').read()).decode() for f in sorted(glob.glob(str(root / 'art' / 'masters' / '*.png')))})
blk = ('<script>window.ART_DATA=' + json.dumps(art, separators=(',', ':')) + ';</script>\n'
       '<script>/* Salamander grand piano samples (MIT, tonejs-instruments), embedded so the file also works offline */\n'
       'window.PIANO_DATA=' + json.dumps(data, separators=(',', ':')) + ';</script>\n<script>\n/* ============ MUSIC CORE ============ */')
anchor = '<script>\n/* ============ MUSIC CORE ============ */'
assert src.count(anchor) == 1
out = src.replace(anchor, blk)
(root / 'dist').mkdir(exist_ok=True)
(root / 'dist' / 'rythmic.html').write_text(out)
print('rythmic/dist/rythmic.html', round(len(out) / 1e6, 2), 'MB,', len(data), 'samples')
