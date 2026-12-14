# @nervure/emoji

[Fluent Emoji](https://github.com/microsoft/fluentui-emoji) in the [nervure](https://nervurejs.github.io) family. It gives the 1,595 emoji of Microsoft in their three vector styles: color, flat and high contrast. It has the five skin tones where they exist. The 7,885 SVG files are the files of Microsoft, copied byte for byte ([SOURCE](SOURCE.md)). No dependency.

This package holds the code and the flat and high contrast files (33 MB). The color files (132 MB) are in [`@nervure/emoji-color`](https://www.npmjs.com/package/@nervure/emoji-color). From a CDN you need nothing more: the color images come from that package on jsDelivr by themselves. To serve the files yourself, or to read them on the server, install both.

## Install

```bash
npm install @nervure/emoji
yarn add @nervure/emoji
pnpm add @nervure/emoji
bun add @nervure/emoji
```

Or with no build step, one script tag. It defines `<nv-emoji>` and the global `nervureEmoji`:

```html
<script src="https://unpkg.com/@nervure/emoji/cdn/nervure-emoji.min.js"></script>
```

## Use

```js
import { emoji, emojiUrl, getEmoji, search, replaceEmoji } from '@nervure/emoji';

document.body.append(emoji('thumbs-up', { style: 'flat', tone: 'medium', size: 24 }));
emojiUrl('👍🏽'); // https://cdn.jsdelivr.net/npm/@nervure/emoji@0.1.0/svg/color/thumbs-up-medium.svg
getEmoji('❤️'); // { slug: 'red-heart', glyph: '❤️', group: 'Smileys & Emotion', … }
search('pizza'); // [{ slug: 'pizza', … }]
replaceEmoji(document.querySelector('article')); // the emoji of a text become Fluent images, as Twemoji does
```

```html
<script type="module">import '@nervure/emoji/element';</script>
<nv-emoji name="party-popper" emoji-style="color" size="32"></nv-emoji>
<nv-emoji name="👍🏾"></nv-emoji>
```

On the server: `import { emojiSvg } from '@nervure/emoji/node'` gives the SVG markup, read from the installed packages (`@nervure/emoji-color` for the color style).


Full guide, with React, Vue, the CDN and the server: https://nervurejs.github.io/emoji/guide. Live examples: https://nervurejs.github.io/emoji/.

## Options

| Option | Meaning |
|---|---|
| `style` | `color` (default), `flat`, `high-contrast`. 3D exists only as PNG and is not in the package. |
| `tone` | `default`, `light`, `medium-light`, `medium`, `medium-dark`, `dark`. A glyph with a skin tone (`👍🏽`) gives its tone. High contrast has no tones. |
| `base` | Where the package is served, if not from jsDelivr: `'/vendor/@nervure/emoji'`. |
| `size` | Size of the image, in pixels. Default 32. |
| `animate` | `load`, `hover`, `click`, `loop`. Default `none`. Readers who ask for less motion get the emoji still. |
| `motion` | `pop`, `bounce`, `beat`, `ring`, `wave`, `shake`, `pulse`, `flicker`, `float`, `spin`, `nudge`, `tada`. By default the one that suits the emoji (`emojiMotion('red-heart')` is `beat`). |

## Files

`svg/flat/<name>.svg`, `svg/high-contrast/<name>.svg` here, `svg/color/<name>.svg` in `@nervure/emoji-color`, and `<name>-<tone>.svg` for the skin tones. `svg/emoji.json` holds the metadata of each emoji (glyph, code points, group, keywords).

To serve them yourself:

```bash
npm install @nervure/emoji @nervure/emoji-color
cp -r node_modules/@nervure/emoji/svg/. public/vendor/emoji/svg/
cp -r node_modules/@nervure/emoji-color/svg/. public/vendor/emoji/svg/
```

Then `emoji('rocket', { base: '/vendor/emoji' })`.

## Licence

The code and the drawings are under the MIT licence. The drawings are © Microsoft Corporation ([LICENSE-FLUENT](LICENSE-FLUENT)).

## Develop

```bash
cd packages/emoji
npm run check      # types, build, tests
python3 scripts/import-fluent.py <clone of microsoft/fluentui-emoji> . && npm run generate   # a newer version of Fluent
```

## Publish

Publish `@nervure/emoji-color` with the same version first (tag `emoji-color-v1.2.3`). A tag `emoji-v1.2.3` runs `.github/workflows/emoji.yml`. It tests the package, makes a GitHub release and publishes to npm with provenance. Once: add a trusted publisher for `nervurejs/nervure`, workflow `emoji.yml`, in the settings of `@nervure/emoji` on npmjs.com.
