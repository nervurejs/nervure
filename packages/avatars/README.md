# @nervure/avatars

Avatars from the [nervure](https://nervurejs.github.io) family. They are made of the 46 vector parts of [« Avatar Illustration System »](https://www.figma.com/community/file/829741575478342595) by Micah Lanier. The parts are exported from the Figma file without change. Plain JavaScript and a web component. No dependency.

## Install

```bash
npm install @nervure/avatars
yarn add @nervure/avatars
pnpm add @nervure/avatars
bun add @nervure/avatars
```

Or with no build step, one script tag. It defines `<nv-avatar>` and the global `nervureAvatars`:

```html
<script src="https://unpkg.com/@nervure/avatars/cdn/nervure-avatars.min.js"></script>
```

## Use

```js
import { avatarSvg, avatar, partsFromSeed } from '@nervure/avatars';

const markup = avatarSvg({ preset: 'sample-2', size: 96, title: 'Ada' }); // on the server
document.body.append(avatar({ parts: { hair: 'hair-pixie', glasses: 'glasses-round' } }));
document.body.append(avatar({ parts: partsFromSeed('ada@example.org'), size: 48 })); // same text, same avatar
```

```html
<script type="module">import '@nervure/avatars/element';</script>
<nv-avatar preset="sample-3" hair="hair-full" glasses="none" size="96" title="Grace"></nv-avatar>
```


Full guide, with React, Vue, the CDN and the server: https://nervurejs.github.io/avatars/guide. Live examples: https://nervurejs.github.io/avatars/.

## The drawings of the file, exactly

`originalSvg()` gives the 7 avatars of the Figma file as Figma exports them. Only their size, their accessible name and their ids change:

```js
import { originalSvg, originals } from '@nervure/avatars/originals';
originalSvg('sample-4', { size: 120 });
```

The same files are in `svg/avatars/`. Each part is in `svg/parts/`.

`avatarSvg()` draws an avatar from the parts, at their places in the file. With a preset, it gives the parts the colours that the file gives them. In the file, some parts hold other parts, with their own colours. `originalSvg()` keeps these; `avatarSvg()` draws one part for each slot.

## Options

| Option | Meaning |
|---|---|
| `preset` | `example`, `sample-1` to `sample-6`: the avatars of the file. Default `example`. |
| `parts` | Parts by slot: `background`, `neck`, `base`, `facialHair`, `mouth`, `eyebrows`, `hair`, `eyes`, `glasses`, `nose`, `ear`, `earRing`, `shirt`. `null` empties a slot. `partsOf(slot)` lists the names. |
| `colors` | Colours to swap, as written in the drawing: `{ '#AC6651': '#F9C9B6' }`. |
| `size` | Size in pixels. Default 380, the size of the drawing. |
| `title` | Accessible name. Without it, the avatar is decorative (`aria-hidden`). |
| `animate` | `load`: the parts come in one after the other, then the avatar says hello (it bounces, lifts its eyebrows, blinks). `hover`, `click`: it says hello. `loop`: it comes in, then breathes and blinks. Default `none`. Readers who ask for less motion get it still. |
| `css` | With `avatarSvg()`: puts the stylesheet inside the SVG. Otherwise add `avatarCss` once to the page (`avatar()` and `<nv-avatar animate="hover">` do it). |

## Licence

The code is under the MIT licence. The drawings are by Micah Lanier, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). If you show them, credit him: « Avatars: Avatar Illustration System by Micah Lanier, CC BY 4.0 ». See [LICENSE](LICENSE).

## Develop

```bash
cd packages/avatars
npm run check      # types, build, tests
npm run generate   # after a change in svg/
```

The files of `svg/` come from the Figma file. Do not draw over them: export them again.

## Publish

A tag `avatars-v1.2.3` runs `.github/workflows/avatars.yml`. It tests the package, makes a GitHub release and publishes to npm with provenance. Once: add a trusted publisher for `nervurejs/nervure`, workflow `avatars.yml`, in the settings of `@nervure/avatars` on npmjs.com.
