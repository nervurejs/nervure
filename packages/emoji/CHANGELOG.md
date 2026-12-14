# Changelog

## 0.1.0

- The 1,595 emoji of Fluent Emoji (microsoft/fluentui-emoji, commit 1ffb34c, MIT), in the three vector styles: color, flat and high contrast, with the five skin tones where they exist. 7,885 SVG files, copied byte for byte. The 3,145 color files are in `@nervure/emoji-color`, so that each package stays light and under the size that CDNs serve.
- `emojis`, `groups`, `getEmoji()` (by name or glyph, skin tones too), `search()`, `emojiPath()`, `emojiUrl()`, `emoji()` (an `<img>`), `replaceEmoji()` (replaces the emoji of a text, as Twemoji does), `<nv-emoji>`, and `emojiSvg()` in `@nervure/emoji/node`.
