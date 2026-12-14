---
titleTemplate: ":title | nervure"
title: Fluent Emoji, guide
description: "How to use @nervure/emoji: install, emoji and emojiUrl, getEmoji and search, replaceEmoji for the emoji of a text, the <nv-emoji> web component, React, Vue, the server and your own copy of the files."
---

# Fluent Emoji: guide

## Install

```sh
npm install @nervure/emoji
```

Or, with no build step:

```html
<script src="https://cdn.jsdelivr.net/npm/@nervure/emoji/cdn/nervure-emoji.min.js"></script>
<nv-emoji name="rocket"></nv-emoji>
<script>
  nervureEmoji.replaceEmoji(document.body); // the emoji of the page become Fluent images
</script>
```

The color files are in a second package, `@nervure/emoji-color` (132 MB). From a CDN, you need nothing more. To serve the files yourself or to read them on the server, install both:

```sh
npm install @nervure/emoji @nervure/emoji-color
```

## Show an emoji

```js
import { emoji, emojiUrl } from '@nervure/emoji';

document.body.append(emoji('thumbs-up', { style: 'flat', tone: 'medium', size: 24 })); // an <img>
emojiUrl('👍🏽'); // the URL of its SVG file
```

An emoji is named by its name (`thumbs-up`, `red-heart`, `party-popper`) or by its glyph (`👍`, `❤️`, `👍🏽`). A glyph with a skin tone gives that tone. The `<img>` has the glyph as its `alt`, so a copy of the text keeps the emoji and a screen reader reads it.

## Options

| Option | Meaning |
|---|---|
| `style` | `color` (default), `flat`, `high-contrast`. 3D exists only as PNG and is not in the package. |
| `tone` | `default`, `light`, `medium-light`, `medium`, `medium-dark`, `dark`, for the 310 emoji that have skin tones. High contrast has no tones. |
| `size` | Size of the image in pixels. Default 32. |
| `base` | Where the files are served. Default: jsDelivr, at the version of the package, from `@nervure/emoji-color` for the color style. See [your own copy](#your-own-copy-of-the-files). |

## Find an emoji

```js
import { emojis, groups, getEmoji, search } from '@nervure/emoji';

getEmoji('👍🏽'); // { slug: 'thumbs-up', glyph: '👍', group: 'People & Body', keywords: […], tones: true, tone: 'medium' }
search('pizza'); // the emoji whose name or keywords hold the words, best first
emojis.filter((e) => e.group === 'Food & Drink');
groups; // the 9 groups
```

## Replace the emoji of a text

`replaceEmoji(element, options)` changes each emoji written in the text of an element into a Fluent image, as Twemoji does. It leaves `code`, `pre`, `textarea`, `input`, `script` and `style` alone, and returns how many emoji it changed.

```js
import { replaceEmoji } from '@nervure/emoji';

replaceEmoji(document.querySelector('article'), { style: 'flat', size: 20 });
```

```css
img.nv-emoji { height: 1.2em; width: 1.2em; vertical-align: -0.2em; }
```

## Web component

```html
<script type="module">import '@nervure/emoji/element';</script>

<nv-emoji name="party-popper" size="32"></nv-emoji>
<nv-emoji name="👍🏾" emoji-style="flat"></nv-emoji>
```

The attributes are `name`, `emoji-style`, `tone`, `size` and `base`.

## React and Vue

```jsx
import { emojiUrl } from '@nervure/emoji';

export const Emoji = ({ name, size = 24 }) => <img src={emojiUrl(name, { style: 'flat' })} alt={name} width={size} height={size} />;
```

```vue
<script setup>
import '@nervure/emoji/element';
</script>

<template>
  <nv-emoji name="rocket" size="24" />
</template>
```

In Vue, tell the compiler that `nv-` tags are custom elements: `compilerOptions: { isCustomElement: (tag) => tag.startsWith('nv-') }`.

## On the server

```js
import { emojiSvg } from '@nervure/emoji/node';

const markup = emojiSvg('rocket', { style: 'flat' }); // the SVG text, read from the package
emojiSvg('rocket'); // the color style: needs @nervure/emoji-color
```

## Your own copy of the files

By default the images come from jsDelivr. To serve them yourself, copy the `svg/` folders of the two packages into one folder of your site, then give its address with `base`:

```sh
cp -r node_modules/@nervure/emoji/svg/. public/vendor/emoji/svg/
cp -r node_modules/@nervure/emoji-color/svg/. public/vendor/emoji/svg/
```

```js
emoji('rocket', { base: '/vendor/emoji' }); // /vendor/emoji/svg/color/rocket.svg
```

The files are named `svg/<style>/<name>.svg`, and `svg/<style>/<name>-<tone>.svg` for the skin tones.

## Licence

The code and the drawings are under the MIT licence. The drawings are © Microsoft Corporation. The files follow [microsoft/fluentui-emoji](https://github.com/microsoft/fluentui-emoji) at commit `1ffb34c`.
