import { parts } from './parts.ts';
import { presets } from './presets.ts';
import { avatarCss, injectStyles, partClass, play, reducedMotion } from './animate.ts';
import type { AvatarOptions, AvatarParts, PartDef, PresetPart, Slot, Trigger } from './types.ts';

export { parts, presets, avatarCss, injectStyles, play, reducedMotion };
export type { AvatarOptions, AvatarParts, PartDef, PresetPart, Slot, Trigger };

/** The drawing order of the slots, from the back to the front. */
export const slots: readonly Slot[] = [
  'background',
  'neck',
  'base',
  'facialHair',
  'mouth',
  'eyebrows',
  'hair',
  'eyes',
  'glasses',
  'nose',
  'ear',
  'earRing',
  'shirt',
];

/** The names of the parts of one slot. */
export function partsOf(slot: Slot): string[] {
  return Object.keys(parts).filter((name) => parts[name].slot === slot);
}

/** The parts to draw, in order, with their colours: the preset, then the parts given by slot. */
export function resolve(options: AvatarOptions = {}): PresetPart[] {
  const list: PresetPart[] = [...(presets[options.preset ?? 'example'] ?? presets.example)];
  const slotOf = (p: PresetPart) => parts[p.part].slot;
  for (const slot of slots) {
    if (!options.parts || !(slot in options.parts)) continue;
    const name = options.parts[slot];
    if (name != null && parts[name]?.slot !== slot)
      throw new Error(`@nervure/avatars: "${name}" is not a ${slot} part`);
    const at = list.findIndex((p) => slotOf(p) === slot);
    const kept = list.filter((p) => slotOf(p) !== slot);
    let next = kept;
    if (name != null && at >= 0) next = [...kept.slice(0, at), { part: name }, ...kept.slice(at)];
    else if (name != null) {
      // A slot the preset does not have: before the first part of a later slot
      const rank = slots.indexOf(slot);
      const before = kept.findIndex((p) => slots.indexOf(slotOf(p)) > rank);
      next = before < 0 ? [...kept, { part: name }] : [...kept.slice(0, before), { part: name }, ...kept.slice(before)];
    }
    list.splice(0, list.length, ...next);
  }
  return list;
}

/** The names of the parts to draw, in order. */
export function resolveParts(options: AvatarOptions = {}): string[] {
  return resolve(options).map((p) => p.part);
}

let count = 0;
const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const num = (n: number) => String(Math.round(n * 1000) / 1000);

/** Ids of the exported drawings are made unique, so that several avatars live in one page. */
function scope(body: string, prefix: string): string {
  return body
    .replace(/\bid="([^"]+)"/g, (_, id: string) => `id="${prefix}${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id: string) => `url(#${prefix}${id})`)
    .replace(/xlink:href="#([^"]+)"/g, (_, id: string) => `xlink:href="#${prefix}${id}"`);
}

const colorValue = /^(#[0-9a-f]{3,8}|[a-z]+|rgba?\([\d\s.,%]+\))$/i;

/** All colours of the map are swapped at once, so that a → b and b → c do not turn a into c. */
function recolor(body: string, colors: Record<string, string> | undefined): string {
  if (!colors) return body;
  const map = new Map<string, string>();
  for (const [from, to] of Object.entries(colors))
    if (/^#[0-9a-f]{3,8}$/i.test(from) && colorValue.test(to)) map.set(from.toUpperCase(), to);
  if (!map.size) return body;
  return body.replace(/"(#[0-9a-fA-F]{3,8})"/g, (all, c: string) => {
    const to = map.get(c.toUpperCase());
    return to ? `"${to}"` : all;
  });
}

function partMarkup(
  item: PresetPart,
  prefix: string,
  colors: Record<string, string> | undefined,
  rank: number | null,
): string {
  const p = parts[item.part];
  const body = recolor(recolor(scope(p.body, `${prefix}${item.part}-`), item.colors), colors);
  const svg = `<svg x="${num(p.x + p.dx)}" y="${num(p.y + p.dy)}" width="${p.width}" height="${p.height}" viewBox="0 0 ${p.width} ${p.height}" overflow="visible">${body}</svg>`;
  // Animated, each part is in a group that moves (a nested <svg> takes no transform everywhere)
  if (rank === null) return svg;
  return `<g class="${partClass(p.slot)}"${rank ? ` style="--i:${rank}"` : ''}>${svg}</g>`;
}

const triggers: readonly Trigger[] = ['none', 'load', 'hover', 'click', 'loop'];

/** The avatar as SVG markup. Works without a DOM (server, build). */
export function avatarSvg(options: AvatarOptions = {}): string {
  const list = resolve(options);
  const prefix = `nva${(count++).toString(36)}-`;
  const size = options.size ?? 380;
  const label = options.title
    ? ` role="img" aria-label="${escape(options.title)}"><title>${escape(options.title)}</title`
    : ' aria-hidden="true"';
  const back = list.filter((p) => parts[p.part].slot === 'background');
  const body = list.filter((p) => parts[p.part].slot !== 'background');
  const animate = options.animate ?? 'none';
  if (!triggers.includes(animate))
    throw new Error(`@nervure/avatars: no trigger "${animate}" (${triggers.join(', ')})`);
  const live = animate !== 'none';
  // The parts come in 70 ms apart, from the back to the front, then the avatar says hello
  const motion = live
    ? ` class="nva" data-animate="${animate}" style="--nva-w:${num(0.75 + Math.min(body.length, 12) * 0.07)}s"`
    : '';
  const css = live && options.css ? `<style>${avatarCss}</style>` : '';
  const inner = body.map((n, i) => partMarkup(n, prefix, options.colors, live ? Math.min(i, 12) : null)).join('');
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${num(size)}" height="${num(size)}" viewBox="0 0 380 380" fill="none"${motion}${label}>` +
    css +
    `<defs><clipPath id="${prefix}clip"><circle cx="190" cy="190" r="190"/></clipPath></defs>` +
    back.map((n) => partMarkup(n, prefix, options.colors, live ? 0 : null)).join('') +
    `<g clip-path="url(#${prefix}clip)">${live ? `<g class="nva-b">${inner}</g>` : inner}</g></svg>`
  );
}

/** The avatar as an SVG element, ready to append. Readers who ask for less motion get it still. */
export function avatar(options: AvatarOptions = {}, doc: Document = document): SVGSVGElement {
  const animate = reducedMotion() ? 'none' : (options.animate ?? 'none');
  if (animate !== 'none') injectStyles(doc);
  const parsed = new DOMParser().parseFromString(avatarSvg({ ...options, animate, css: false }), 'image/svg+xml');
  return doc.importNode(parsed.documentElement, true) as unknown as SVGSVGElement;
}

/** Always the same avatar for the same text (a name, an e-mail, an id). */
export function partsFromSeed(seed: string): AvatarParts {
  let h = 2166136261;
  const next = () => {
    for (let i = 0; i < seed.length; i++) h = Math.imul(h ^ seed.charCodeAt(i), 16777619);
    h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0;
    return h;
  };
  const pick = (slot: Slot, none = 0) => {
    const names = partsOf(slot);
    const n = next() % (names.length + none);
    return n < names.length ? names[n] : null;
  };
  // eyes-3 is eyes and glasses drawn together: glasses have their own slot
  const eyes = pick('eyes');
  return {
    background: pick('background'),
    base: 'base-1',
    neck: null,
    ear: pick('ear'),
    earRing: pick('earRing', 4),
    mouth: pick('mouth'),
    eyes: eyes === 'eyes-3' ? 'eyes-eyes' : eyes,
    eyebrows: pick('eyebrows'),
    nose: pick('nose'),
    hair: pick('hair', 1),
    glasses: pick('glasses', 4),
    facialHair: pick('facialHair', 4),
    shirt: pick('shirt'),
  };
}
