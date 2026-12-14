---
titleTemplate: ":title | nervure"
title: Avatars, guide
description: "How to use @nervure/avatars: install, avatarSvg and avatar, the <nv-avatar> web component, React, Vue, the server, one avatar per name, colours, and the CC BY 4.0 credit."
---

# Avatars: guide

## Install

```sh
npm install @nervure/avatars
```

Or, with no build step:

```html
<script src="https://cdn.jsdelivr.net/npm/@nervure/avatars/cdn/nervure-avatars.min.js"></script>
<nv-avatar preset="sample-2" size="96"></nv-avatar>
<script>
  document.body.append(nervureAvatars.avatar({ parts: nervureAvatars.partsFromSeed('ada@example.org') }));
</script>
```

## Three ways to get an avatar

| Function | Gives | Use it |
|---|---|---|
| `avatarSvg(options)` | SVG markup, as text | on the server, in a template, in an e-mail |
| `avatar(options)` | an `<svg>` element | in the browser |
| `originalSvg(name, { size, title })` from `@nervure/avatars/originals` | one of the 7 avatars of the file, as Figma exports it | when you want the drawing of the file, exactly |

```js
import { avatar, avatarSvg, partsFromSeed } from '@nervure/avatars';

// One part per slot
document.body.append(avatar({ parts: { hair: 'hair-pixie', glasses: 'glasses-round', mouth: 'mouth-smile' }, size: 96 }));

// The same name gives the same avatar, every time
document.body.append(avatar({ parts: partsFromSeed('ada@example.org'), size: 48, title: 'Ada' }));

// On the server
const markup = avatarSvg({ preset: 'sample-3', size: 64 });
```

## Options

| Option | Meaning |
|---|---|
| `preset` | `example`, `sample-1` to `sample-6`: the avatars of the file. Default `example`. `parts` changes it slot by slot. |
| `parts` | A part for each slot you want to change: `background`, `neck`, `base`, `facialHair`, `mouth`, `eyebrows`, `hair`, `eyes`, `glasses`, `nose`, `ear`, `earRing`, `shirt`. `null` empties the slot. |
| `colors` | Colours to swap, as written in the drawing: `{ '#F9C9B6': '#AC6651' }` (skin), `{ '#000000': '#3B2A20' }`. |
| `size` | Size in pixels. Default 380, the size of the drawing. |
| `title` | Accessible name. Without it, the avatar is decorative (`aria-hidden`). |

`partsOf(slot)` lists the names of the parts of a slot. `slots` lists the slots, in the order they are drawn. The ids in each avatar are unique, so you can put many avatars in one page.

## Web component

```html
<script type="module">import '@nervure/avatars/element';</script>

<nv-avatar preset="sample-3" size="96" title="Grace"></nv-avatar>
<nv-avatar hair="hair-full" glasses="none" facial-hair="facial-hair-beard"></nv-avatar>
```

The attributes are `preset`, `size`, `title`, and one attribute for each slot (`facial-hair`, `ear-ring` for the slots of two words). `none` empties a slot. A change of attribute draws the avatar again.

## React and Vue

In React, put the element made by `avatar()` in a node of yours. In Vue, the web component is the simplest:

```jsx
import { useEffect, useRef } from 'react';
import { avatar, partsFromSeed } from '@nervure/avatars';

// One avatar per user, made from the e-mail
export function UserAvatar({ email, name, size = 40 }) {
  const ref = useRef(null);
  useEffect(() => {
    ref.current.replaceChildren(avatar({ parts: partsFromSeed(email), size, title: name }));
  }, [email, name, size]);
  return <span ref={ref} />;
}
```

```vue
<script setup>
import '@nervure/avatars/element';
</script>

<template>
  <nv-avatar preset="sample-1" size="40" title="Ada" />
</template>
```

In Vue, tell the compiler that `nv-` tags are custom elements: `compilerOptions: { isCustomElement: (tag) => tag.startsWith('nv-') }` in the Vue plugin of Vite.

## Files

`svg/parts/*.svg`: each part, as exported from Figma. `svg/avatars/*.svg`: the 7 avatars of the file. You can use them in a design tool, or as `<img>`.

## Licence and credit

The code is under the MIT licence. The drawings are by Micah Lanier, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). If you show them in a product or a page, credit him, for example in the footer or the about page:

> Avatars: « Avatar Illustration System » by Micah Lanier, CC BY 4.0.
