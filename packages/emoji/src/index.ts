import { groupNames, rows, version } from './data.ts';
import { MOTIONS, emojiCss, injectStyles, motionOf, motions, play, reducedMotion } from './animate.ts';
import type { Emoji, EmojiMotion, EmojiOptions, EmojiStyle, EmojiTrigger, SkinTone } from './types.ts';

export type { Emoji, EmojiMotion, EmojiOptions, EmojiStyle, EmojiTrigger, SkinTone };
export { emojiCss, injectStyles, motions, play, reducedMotion };

/** The motion an emoji makes when it is animated, unless another is asked: `beat` for a heart. */
export function emojiMotion(nameOrGlyph: string): EmojiMotion {
  const e = getEmoji(nameOrGlyph);
  return e ? motionOf(e) : 'pop';
}

const triggers: EmojiTrigger[] = ['none', 'load', 'hover', 'click', 'loop'];
export { version };

const toneNames: SkinTone[] = ['light', 'medium-light', 'medium', 'medium-dark', 'dark'];
const styles: EmojiStyle[] = ['color', 'flat', 'high-contrast'];

/** The 1,595 emoji of Fluent Emoji, in the order of their names. */
export const emojis: Emoji[] = rows.map(([slug, glyph, unicode, group, keywords, tones]) => ({
  slug,
  glyph,
  unicode,
  group: groupNames[group],
  keywords: keywords ? keywords.split('|') : [],
  tones: tones !== 0,
}));

export const groups: readonly string[] = groupNames;

const bySlug = new Map(emojis.map((e) => [e.slug, e]));
const fromCode = (code: string) => String.fromCodePoint(...code.split(' ').map((c) => parseInt(c, 16)));
const strip = (s: string) => s.replace(/️/g, '');

// Every way an emoji is written, without the variation selector U+FE0F: glyph → slug and tone
const byGlyph = new Map<string, { slug: string; tone: SkinTone }>();
rows.forEach(([slug, glyph, unicode, , , tones]) => {
  byGlyph.set(strip(glyph), { slug, tone: 'default' });
  if (unicode) byGlyph.set(strip(fromCode(unicode)), { slug, tone: 'default' });
  if (tones) tones.forEach((code, i) => byGlyph.set(strip(fromCode(code)), { slug, tone: toneNames[i] }));
});

/** An emoji by its slug (`thumbs-up`) or its glyph (`👍`, `👍🏽`). */
export function getEmoji(nameOrGlyph: string): (Emoji & { tone: SkinTone }) | undefined {
  const e = bySlug.get(nameOrGlyph);
  if (e) return { ...e, tone: 'default' };
  const g = byGlyph.get(strip(nameOrGlyph));
  return g ? { ...bySlug.get(g.slug)!, tone: g.tone } : undefined;
}

/** Emoji whose name or keywords hold the words of the query, best first. */
export function search(query: string, limit = 50): Emoji[] {
  const words = query
    .toLowerCase()
    .split(/[\s-]+/)
    .filter(Boolean);
  if (!words.length) return [];
  const scored: [number, Emoji][] = [];
  for (const e of emojis) {
    const hay = `${e.slug.replace(/-/g, ' ')} ${e.keywords.join(' ')}`.toLowerCase();
    if (!words.every((w) => hay.includes(w))) continue;
    const name = e.slug.replace(/-/g, ' ');
    scored.push([(name === words.join(' ') ? 0 : name.startsWith(words[0]) ? 1 : 2) * 1000 + name.length, e]);
  }
  return scored
    .sort((a, b) => a[0] - b[0])
    .slice(0, limit)
    .map(([, e]) => e);
}

/** Path of the SVG file: `svg/flat/thumbs-up-medium.svg` (the color files are in `@nervure/emoji-color`, at the same path). */
export function emojiPath(nameOrGlyph: string, options: EmojiOptions = {}): string {
  const e = getEmoji(nameOrGlyph);
  if (!e) throw new Error(`@nervure/emoji: no emoji "${nameOrGlyph}"`);
  const style = options.style ?? 'color';
  if (!styles.includes(style)) throw new Error(`@nervure/emoji: no style "${style}" (${styles.join(', ')})`);
  const tone = options.tone ?? e.tone;
  const suffix =
    e.tones && style !== 'high-contrast' && tone !== 'default' && toneNames.includes(tone) ? `-${tone}` : '';
  return `svg/${style}/${e.slug}${suffix}.svg`;
}

/** URL of the SVG file. Without `base`: jsDelivr, from `@nervure/emoji-color` for the color style, from this package for the others. */
export function emojiUrl(nameOrGlyph: string, options: EmojiOptions = {}): string {
  // The color files are in @nervure/emoji-color (same version), the others in this package
  const pkg = (options.style ?? 'color') === 'color' ? '@nervure/emoji-color' : '@nervure/emoji';
  const base = options.base ?? `https://cdn.jsdelivr.net/npm/${pkg}@${version}/`;
  return base.replace(/\/?$/, '/') + emojiPath(nameOrGlyph, options);
}

/** An `<img>` of the emoji, with the glyph as its text for readers and for copy. */
export function emoji(nameOrGlyph: string, options: EmojiOptions = {}, doc: Document = document): HTMLImageElement {
  const e = getEmoji(nameOrGlyph);
  const img = doc.createElement('img');
  img.src = emojiUrl(nameOrGlyph, options);
  img.alt = e ? (e.tone === 'default' ? e.glyph : nameOrGlyph) : nameOrGlyph;
  img.className = 'nv-emoji';
  img.draggable = false;
  img.decoding = 'async';
  img.loading = 'lazy';
  const size = String(options.size ?? 32);
  img.width = Number(size);
  img.height = Number(size);
  const animate = options.animate ?? 'none';
  if (!triggers.includes(animate)) throw new Error(`@nervure/emoji: no trigger "${animate}" (${triggers.join(', ')})`);
  if (options.motion && !(options.motion in MOTIONS))
    throw new Error(`@nervure/emoji: no motion "${options.motion}" (${motions.join(', ')})`);
  if (animate !== 'none' && !reducedMotion()) {
    injectStyles(doc);
    img.dataset.animate = animate;
    img.dataset.motion = options.motion ?? (e ? motionOf(e) : 'pop');
  }
  return img;
}

let pattern: RegExp | undefined;
function glyphPattern(): RegExp {
  // Longest first, so that 👍🏽 wins over 👍 and a family over its people
  pattern ??= new RegExp(
    [...byGlyph.keys()]
      .sort((a, b) => b.length - a.length)
      .map((g) => Array.from(g, (c) => c.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\uFE0F?').join(''))
      .join('|'),
    'gu',
  );
  return pattern;
}

const skipped = new Set(['SCRIPT', 'STYLE', 'TEXTAREA', 'INPUT', 'CODE', 'PRE', 'NOSCRIPT']);

/** Replaces the emoji written in the text of `root` by Fluent images, as Twemoji does. Returns how many. */
export function replaceEmoji(root: Element, options: EmojiOptions = {}): number {
  const doc = root.ownerDocument;
  const walker = doc.createTreeWalker(root, 4 /* NodeFilter.SHOW_TEXT */);
  const texts: Text[] = [];
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const parent = n.parentElement;
    if (parent && !skipped.has(parent.tagName) && !parent.closest('.nv-emoji')) texts.push(n as Text);
  }
  let count = 0;
  const re = glyphPattern();
  for (const text of texts) {
    const value = text.data;
    re.lastIndex = 0;
    if (!re.test(value)) continue;
    re.lastIndex = 0;
    const frag = doc.createDocumentFragment();
    let last = 0;
    for (const m of value.matchAll(re)) {
      if (m.index > last) frag.append(value.slice(last, m.index));
      const img = emoji(m[0], options, doc);
      img.alt = m[0];
      frag.append(img);
      last = m.index + m[0].length;
      count++;
    }
    if (last < value.length) frag.append(value.slice(last));
    text.replaceWith(frag);
  }
  return count;
}
