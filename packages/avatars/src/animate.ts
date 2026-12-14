import type { Slot } from './types.ts';

const EASE = 'cubic-bezier(.34,.7,.3,1)';
const N = 'transform:none';

const LOAD = '.nva[data-animate=load]';
const LOOP = '.nva[data-animate=loop]';
const HOVER = ['.nva[data-animate=hover]:hover', '.nv-avatar-trigger:hover .nva[data-animate=hover]'];
const CLICK = '.nva.nva-on[data-animate=click]';
const ON = [...HOVER, CLICK];

/** Every prefix with every child: `a b,a c,d b,d c`. */
const each = (prefixes: readonly string[], children: readonly string[]): string =>
  prefixes.flatMap((p) => children.map((c) => `${p} ${c}`)).join(',');

/** The parts that move on their own. Written as children of `.nva-b`, to win over its coming in. */
const PART = '.nva-b>.nva-p';
const EYES = ['.nva-b>.nva-eyes', '.nva-b>.nva-glasses'];
const BROWS = ['.nva-b>.nva-eyebrows'];
const IN = `nva-in .55s ${EASE} calc(.2s + var(--i,0)*70ms) backwards`;

const build = (): string =>
  [
    'nv-avatar{display:inline-block;line-height:0;vertical-align:middle}',
    '.nva-p,.nva-b{transform-box:fill-box;transform-origin:50% 100%}',
    '.nva-eyes,.nva-glasses,.nva-mouth,.nva-background{transform-origin:50% 50%}',
    // Coming in: the background opens, then each part rises in its place, from the back to the front
    `@keyframes nva-open{0%{transform:scale(0);opacity:0}70%{transform:scale(1.04);opacity:1}100%{${N}}}`,
    `@keyframes nva-in{0%{transform:translateY(14px);opacity:0}60%{opacity:1}80%{transform:translateY(-2px)}100%{${N}}}`,
    // Saying hello: the head bounces, the eyebrows lift, the eyes blink
    `@keyframes nva-hello{0%,100%{${N}}25%{transform:translateY(-6px) rotate(-2deg)}50%{transform:translateY(1px)}70%{transform:translateY(-2px) rotate(1deg)}}`,
    `@keyframes nva-lift{0%,100%{${N}}25%,55%{transform:translateY(-5px)}}`,
    `@keyframes nva-blink{0%,100%{${N}}40%,52%{transform:scaleY(.1)}}`,
    // Living, in a loop: breathing, a blink now and then, the eyebrows once in a while
    `@keyframes nva-breathe{0%,100%{${N}}50%{transform:translateY(-3px) scale(1.01)}}`,
    `@keyframes nva-blink-l{0%,90%,100%{${N}}93%,95%{transform:scaleY(.1)}}`,
    `@keyframes nva-lift-l{0%,70%,84%,100%{${N}}74%,80%{transform:translateY(-5px)}}`,
    // Load: comes in, then says hello
    `${each([LOAD, LOOP], ['.nva-background'])}{animation:nva-open .6s ${EASE} backwards}`,
    `${each([LOAD, LOOP], [PART])}{animation:${IN}}`,
    `${LOAD} .nva-b{animation:nva-hello .9s ${EASE} var(--nva-w,1.2s) both}`,
    `${each([LOAD], EYES)}{animation:${IN},nva-blink .5s ${EASE} calc(var(--nva-w,1.2s) + .2s)}`,
    `${each([LOAD], BROWS)}{animation:${IN},nva-lift .9s ${EASE} var(--nva-w,1.2s)}`,
    // Hover and click: says hello
    `${each(ON, ['.nva-b'])}{animation:nva-hello .9s ${EASE}}`,
    `${each(ON, EYES)}{animation:nva-blink .5s ${EASE} .2s}`,
    `${each(ON, BROWS)}{animation:nva-lift .9s ${EASE}}`,
    // Loop: comes in, then lives
    `${LOOP} .nva-b{animation:nva-breathe 3.6s ease-in-out var(--nva-w,1.2s) infinite}`,
    `${each([LOOP], EYES)}{animation:${IN},nva-blink-l 4.2s linear var(--nva-w,1.2s) infinite}`,
    `${each([LOOP], BROWS)}{animation:${IN},nva-lift-l 7s ${EASE} var(--nva-w,1.2s) infinite}`,
    // Readers who ask for less motion get the finished avatar, at once
    '@media (prefers-reduced-motion:reduce){.nva,.nva *{animation:none!important}}',
  ].join('');

/** The stylesheet of the animations: added once per document by `avatar()`, or by hand with `avatarSvg()`. */
export const avatarCss: string = build();

/** The class of the group around one part. */
export const partClass = (slot: Slot): string => `nva-p nva-${slot}`;

/** True when the reader asked for less motion. */
export const reducedMotion = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Plays the animation of an avatar again (the `click` trigger does it on each click). */
export function play(svg: Element): void {
  if (reducedMotion()) return;
  svg.classList.remove('nva-on');
  void svg.getBoundingClientRect();
  svg.classList.add('nva-on');
}

const onClick = (event: Event): void => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  const own = target.closest('.nva[data-animate=click]');
  if (own) play(own);
};

const STYLE_ID = 'nv-avatars-style';
const ready = new WeakSet<Document | ShadowRoot>();

/** Adds the animation stylesheet to a document or a shadow root, once, and listens to clicks for `click`. */
export function injectStyles(root: Document | ShadowRoot | undefined = globalThis.document): void {
  if (!root || ready.has(root)) return;
  const isDoc = (root as Node).nodeType === 9;
  const doc = isDoc ? (root as Document) : root.ownerDocument;
  if (!doc) return;
  ready.add(root);
  if (!root.querySelector(`#${STYLE_ID}`)) {
    const style = doc.createElement('style');
    style.id = STYLE_ID;
    style.textContent = avatarCss;
    (isDoc ? ((root as Document).head ?? (root as Document).documentElement) : root).append(style);
  }
  root.addEventListener('click', onClick);
}
