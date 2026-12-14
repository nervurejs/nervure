# @nervure/emoji-color

The color style of [Fluent Emoji](https://github.com/microsoft/fluentui-emoji) for [`@nervure/emoji`](https://www.npmjs.com/package/@nervure/emoji): 3,145 SVG files, the 1,595 emoji of Microsoft and their skin tones, copied byte for byte. This package holds only files, no code.

It is apart because the color files weigh 132 MB: `@nervure/emoji` (flat and high contrast, 33 MB) stays light, and each package stays under the size that CDNs serve.

## Do I need it?

- **No**, if you show the emoji from a CDN: `emoji('rocket')` from `@nervure/emoji` takes the color files from this package on jsDelivr by itself.
- **Yes**, if you serve the files yourself, or read them on the server with `emojiSvg()` from `@nervure/emoji/node`:

```bash
npm install @nervure/emoji @nervure/emoji-color
cp -r node_modules/@nervure/emoji/svg/. public/vendor/emoji/svg/
cp -r node_modules/@nervure/emoji-color/svg/. public/vendor/emoji/svg/
```

```js
import { emoji } from '@nervure/emoji';
emoji('rocket', { base: '/vendor/emoji' }); // /vendor/emoji/svg/color/rocket.svg
```

Install the same version as `@nervure/emoji`.

## Files

`svg/color/<name>.svg`, and `svg/color/<name>-<tone>.svg` for the skin tones (`light`, `medium-light`, `medium`, `medium-dark`, `dark`). The names are those of `@nervure/emoji`. Source: [SOURCE of @nervure/emoji](https://github.com/nervurejs/nervure/blob/main/packages/emoji/SOURCE.md).

## Licence

MIT. The drawings are © Microsoft Corporation ([LICENSE-FLUENT](LICENSE-FLUENT)).

## Publish

A tag `emoji-color-v1.2.3` runs `.github/workflows/emoji-color.yml`. Publish it with the same version as `@nervure/emoji`.
