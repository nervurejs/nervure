# Copies the SVG files of a clone of microsoft/fluentui-emoji into svg/, byte for byte, and writes svg/emoji.json.
# Usage: python3 scripts/import-fluent.py <clone of fluentui-emoji> .
import json, os, re, shutil, sys, hashlib
src, pkg = sys.argv[1], sys.argv[2]
styles = {'Color': 'color', 'Flat': 'flat', 'High Contrast': 'high-contrast'}
tones = {'Default': None, 'Light': 'light', 'Medium-Light': 'medium-light', 'Medium': 'medium', 'Medium-Dark': 'medium-dark', 'Dark': 'dark'}
slug = lambda n: re.sub(r'[^a-z0-9]+', '-', n.lower()).strip('-')
out, seen, meta, n = os.path.join(pkg, 'svg'), {}, [], 0
# The color style goes to the package next door, @nervure/emoji-color
dirs = {st: os.path.join(pkg, '..', 'emoji-color', 'svg', st) if st == 'color' else os.path.join(out, st) for st in styles.values()}
for d in dirs.values(): os.makedirs(d, exist_ok=True)
for name in sorted(os.listdir(os.path.join(src, 'assets'))):
    d = os.path.join(src, 'assets', name)
    if not os.path.isdir(d): continue
    m = json.load(open(os.path.join(d, 'metadata.json')))
    s = slug(name); toned = False; files = {}
    for root, _, fs in os.walk(d):
        for f in fs:
            if not f.endswith('.svg'): continue
            rel = os.path.relpath(root, d).split(os.sep)
            style = styles[rel[-1]]
            tone = tones[rel[0]] if len(rel) == 2 else None
            if len(rel) == 2: toned = True
            target = os.path.join(dirs[style], s + (f'-{tone}' if tone else '') + '.svg')
            assert target not in seen, (target, seen.get(target))
            seen[target] = os.path.join(root, f)
            shutil.copyfile(os.path.join(root, f), target); n += 1
            files.setdefault(style, []).append(tone or 'default')
    meta.append({'slug': s, 'name': name, 'glyph': m.get('glyph', ''), 'unicode': m.get('unicode', ''),
                 'group': m.get('group', ''), 'keywords': m.get('keywords', []), 'tones': toned,
                 'styles': sorted(files)})
json.dump(meta, open(os.path.join(pkg, 'svg', 'emoji.json'), 'w'), ensure_ascii=False, indent=0)
# proof that every file is a byte-for-byte copy
bad = [t for t, s2 in seen.items() if hashlib.sha256(open(t,'rb').read()).digest() != hashlib.sha256(open(s2,'rb').read()).digest()]
print(n, 'files copied,', len(meta), 'emoji,', len(bad), 'differ')
# The skin tone code points of each emoji (light → dark, without the default), for scripts/generate.mjs
tones_out = {}
for name in os.listdir(os.path.join(src, 'assets')):
    p = os.path.join(src, 'assets', name, 'metadata.json')
    if os.path.isfile(p):
        t = json.load(open(p)).get('unicodeSkintones')
        if t: tones_out[slug(name)] = t[1:]
json.dump(tones_out, open(os.path.join(pkg, 'svg', 'tones.json'), 'w'), indent=0, sort_keys=True)
