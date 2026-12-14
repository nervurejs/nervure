# Changelog

## Unreleased

- `animate`: `load`, `hover`, `click`, `loop`. The parts come in one after the other, then the avatar says hello (bounce, eyebrows, blink); in a loop it breathes and blinks. `avatarCss`, `injectStyles()`, `play()`, `css` to embed the stylesheet, and `animate` on `<nv-avatar>`.

## 0.1.0

- The 46 parts of "Avatar Illustration System" by Micah Lanier (CC BY 4.0), exported from the Figma file without change: backgrounds, heads, necks, ears, ear rings, mouths, eyes, eyebrows, noses, hair, glasses, facial hair, shirts.
- The 7 avatars of the file as presets (`example`, `sample-1` to `sample-6`), placed as in the file, and as static files in `svg/avatars/`.
- `avatarSvg()` (markup, no DOM needed), `avatar()` (SVG element), `<nv-avatar>`, `partsFromSeed()` (the same avatar for the same name), colour swaps.
