# Source of svg/

The files of `svg/flat` and `svg/high-contrast`, and those of `svg/color` in `@nervure/emoji-color` (`packages/emoji-color`), are copies, byte for byte, of the SVG files of
[microsoft/fluentui-emoji](https://github.com/microsoft/fluentui-emoji), commit `1ffb34c752ecf5d402f04cfb4b392c77f57c54bc`
(2026-08-24), MIT license (`LICENSE-FLUENT`). Only their names change:

| In microsoft/fluentui-emoji | Here |
|---|---|
| `assets/Thumbs up/Default/Flat/thumbs_up_flat_default.svg` | `svg/flat/thumbs-up.svg` |
| `assets/Thumbs up/Medium/Color/thumbs_up_color_medium.svg` | `svg/color/thumbs-up-medium.svg` in `@nervure/emoji-color` |
| `assets/Grinning face/High Contrast/grinning_face_high_contrast.svg` | `svg/high-contrast/grinning-face.svg` |

`svg/emoji.json` and `svg/tones.json` hold the `metadata.json` of each emoji (glyph, code points, group, keywords, skin
tones). The 3D style is not here: it exists only as PNG.

The Figma file « Fluent emoji » of Microsoft is an older state of the same drawings, for three groups only. The files
here follow the repository, which is complete and newer.

To take a newer version: clone the repository, run `python3 scripts/import-fluent.py <clone> .`, then
`npm run generate`.
