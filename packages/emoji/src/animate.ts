import type { Emoji, EmojiMotion } from './types.ts';

const EASE = 'cubic-bezier(.34,.7,.3,1)';
const N = 'transform:none';

interface MotionSpec {
  /** Keyframes, ending on the resting emoji. Moves are in % of the emoji, so they fit every size. */
  readonly k: string;
  /** Duration, ms. */
  readonly t: number;
  /** The point it turns or grows around. */
  readonly o: string;
  /** Loops without a pause, at a steady speed. */
  readonly steady?: true;
}

/** The motions, by name. Every one ends where it started. */
export const MOTIONS: Readonly<Record<EmojiMotion, MotionSpec>> = {
  pop: { k: `0%{transform:scale(0);opacity:0}60%{transform:scale(1.2);opacity:1}100%{${N}}`, t: 520, o: '50% 50%' },
  bounce: {
    k: `0%,100%{${N}}30%{transform:translateY(-22%) scale(1.04,.96)}55%{transform:translateY(0) scale(1.06,.94)}72%{transform:translateY(-7%)}`,
    t: 900,
    o: '50% 100%',
  },
  beat: {
    k: `0%,100%{${N}}15%{transform:scale(1.22)}30%{transform:scale(.95)}45%{transform:scale(1.14)}65%{${N}}`,
    t: 900,
    o: '50% 55%',
  },
  ring: {
    k: `0%,100%{${N}}10%{transform:rotate(16deg)}25%{transform:rotate(-14deg)}40%{transform:rotate(9deg)}55%{transform:rotate(-5deg)}70%{transform:rotate(2deg)}`,
    t: 1000,
    o: '50% 10%',
  },
  wave: {
    k: `0%,100%{${N}}15%{transform:rotate(18deg)}30%{transform:rotate(-10deg)}45%{transform:rotate(16deg)}60%{transform:rotate(-6deg)}75%{transform:rotate(6deg)}`,
    t: 1200,
    o: '70% 90%',
  },
  shake: {
    k: `0%,100%{${N}}15%,55%{transform:translateX(-7%) rotate(-3deg)}35%,75%{transform:translateX(7%) rotate(3deg)}`,
    t: 650,
    o: '50% 50%',
  },
  pulse: { k: `0%,100%{${N};opacity:1}40%{transform:scale(1.22) rotate(8deg);opacity:.8}`, t: 800, o: '50% 50%' },
  flicker: {
    k: `0%,100%{${N}}20%{transform:scale(.92,1.1)}45%{transform:scale(1.06,.94)}70%{transform:scale(.96,1.05)}`,
    t: 1000,
    o: '50% 100%',
  },
  float: {
    k: `0%,100%{${N}}35%{transform:translate(4%,-10%) rotate(-3deg)}70%{transform:translate(-3%,-3%) rotate(2deg)}`,
    t: 1800,
    o: '50% 50%',
  },
  spin: { k: `0%{${N}}100%{transform:rotate(360deg)}`, t: 1200, o: '50% 50%', steady: true },
  nudge: { k: `0%,100%{${N}}40%{transform:translateX(12%)}`, t: 650, o: '50% 50%' },
  tada: {
    k: `0%,100%{${N}}10%,20%{transform:scale(.9) rotate(-4deg)}30%,50%,70%{transform:scale(1.12) rotate(4deg)}40%,60%{transform:scale(1.12) rotate(-4deg)}80%{transform:scale(1)}`,
    t: 1000,
    o: '50% 50%',
  },
};

export const motions = Object.keys(MOTIONS) as EmojiMotion[];

/** The motion that suits an emoji, from its name and its group: a heart beats, a bell rings, a hand waves. */
const RULES: readonly [RegExp, EmojiMotion][] = [
  [/heart|love-letter|kiss-mark/, 'beat'],
  [/bell|alarm-clock|telephone|mobile-phone|postal-horn/, 'ring'],
  [/waving-hand|raised-hand|vulcan|call-me|hand-with-fingers/, 'wave'],
  [/fire|candle|flame|diya/, 'flicker'],
  [/star|sparkle|glowing|dizzy|high-voltage|collision|light-bulb|gem|crown|trophy|medal/, 'pulse'],
  [/rocket|airplane|helicopter|balloon|ghost|cloud|bird|butterfly|dove|bat|parachute|ufo|flying/, 'float'],
  [/gear|cyclone|globe|optical-disk|dvd|wheel|hourglass|lollipop|yo-yo|nazar|recycling/, 'spin'],
  [/ball|basketball|volleyball|rugby|softball|baseball|tennis|bouncing|frog|kangaroo|rabbit/, 'bounce'],
  [
    /angry|pouting|enraged|cursing|steam-from-nose|anxious|fearful|screaming|cold-face|nauseated|confounded|persevering|shaking/,
    'shake',
  ],
  [/backhand-index-pointing|index-pointing|arrow|right-facing|left-facing/, 'nudge'],
  [/party|confetti|tada|clapping|raising-hands|partying|fireworks|sparkler|birthday|gift|wrapped/, 'tada'],
];

export function motionOf(e: Pick<Emoji, 'slug' | 'group'>): EmojiMotion {
  for (const [re, motion] of RULES) if (re.test(e.slug)) return motion;
  if (e.group === 'Smileys & Emotion') return 'bounce';
  if (e.group === 'People & Body') return 'wave';
  return 'pop';
}

const REST = 0.6;
/** In a loop, the motion takes the first 60 % and the emoji rests for the rest. Only the selectors change. */
const squeeze = (k: string): string =>
  k.replace(
    /(^|\})([\d.,%\s]+)\{/g,
    (_, end: string, sel: string) =>
      `${end}${sel.replace(/(\d+(?:\.\d+)?)%/g, (__, p: string) => `${Math.round(Number(p) * REST * 10) / 10}%`)}{`,
  );

const LOAD = '.nv-emoji[data-animate=load]';
const LOOP = '.nv-emoji[data-animate=loop]';
const ON = [
  '.nv-emoji[data-animate=hover]:hover',
  '.nv-emoji-trigger:hover .nv-emoji[data-animate=hover]',
  '.nv-emoji.nve-on[data-animate=click]',
];

const build = (): string => {
  const rules = [
    'nv-emoji{display:inline-block;line-height:0;vertical-align:middle}',
    '.nv-emoji{transform-origin:50% 50%}',
  ];
  for (const [name, m] of Object.entries(MOTIONS)) {
    rules.push(`@keyframes nve-${name}{${m.k}}`);
    if (!m.steady) rules.push(`@keyframes nve-${name}-l{${squeeze(m.k)}}`);
    const loop = m.steady ? `nve-${name} ${m.t}ms linear` : `nve-${name}-l ${Math.round(m.t / REST)}ms ${EASE}`;
    rules.push(
      `.nv-emoji[data-motion=${name}]{transform-origin:${m.o};--nve-k:nve-${name};--nve-t:${m.t}ms;--nve-l:${loop}}`,
    );
  }
  rules.push(
    // Load: it pops in, then makes its motion
    `@keyframes nve-in{0%{transform:scale(0);opacity:0}60%{transform:scale(1.15);opacity:1}100%{${N}}}`,
    `${LOAD}{animation:nve-in .45s ${EASE} backwards,var(--nve-k) var(--nve-t) ${EASE} .45s}`,
    `${ON.join(',')}{animation:var(--nve-k) var(--nve-t) ${EASE}}`,
    `${LOOP}{animation:var(--nve-l) infinite}`,
    '@media (prefers-reduced-motion:reduce){.nv-emoji{animation:none!important}}',
  );
  return rules.join('');
};

/** The stylesheet of the animations: added once per document by `emoji()`, or by hand for server-made `<img>`. */
export const emojiCss: string = build();

/** True when the reader asked for less motion. */
export const reducedMotion = (): boolean =>
  typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Plays the animation of an emoji again (the `click` trigger does it on each click). */
export function play(img: Element): void {
  if (reducedMotion()) return;
  img.classList.remove('nve-on');
  void img.getBoundingClientRect();
  img.classList.add('nve-on');
}

const onClick = (event: Event): void => {
  const target = event.target;
  if (target instanceof Element && target.matches('.nv-emoji[data-animate=click]')) play(target);
};

const STYLE_ID = 'nv-emoji-style';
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
    style.textContent = emojiCss;
    (isDoc ? ((root as Document).head ?? (root as Document).documentElement) : root).append(style);
  }
  root.addEventListener('click', onClick);
}
