<script setup lang="ts">
// The avatar maker: start from an avatar of the file, a name or chance, change it part by part and colour by colour,
// then take the code that draws exactly this avatar (JavaScript, HTML, web component, server) or the SVG file.
import { computed, onMounted, ref, watch } from 'vue';
import { avatar, avatarSvg, partsFromSeed, partsOf, presets, resolveParts, slots, type AvatarOptions, type AvatarParts, type Slot } from '@nervure/avatars';

const names: Record<Slot, string> = { background: 'Background', neck: 'Neck', base: 'Head', facialHair: 'Facial hair', mouth: 'Mouth', eyebrows: 'Eyebrows', hair: 'Hair', eyes: 'Eyes', glasses: 'Glasses', nose: 'Nose', ear: 'Ear', earRing: 'Ear ring', shirt: 'Shirt' };
const attrs: Record<Slot, string> = { background: 'background', neck: 'neck', base: 'base', facialHair: 'facial-hair', mouth: 'mouth', eyebrows: 'eyebrows', hair: 'hair', eyes: 'eyes', glasses: 'glasses', nose: 'nose', ear: 'ear', earRing: 'ear-ring', shirt: 'shirt' };
const required: Slot[] = ['base'];
const label = (part: string) => part.replace(/^(facial-hair|ear-ring|[a-z]+)-/, '').replace(/-/g, ' ');

// Colours of the drawing that can be swapped on their own, with the values the Figma file itself uses
const tints = [
  { key: 'skin', name: 'Skin', from: ['#AC6651'], swatches: ['#AC6651', '#F9C9B6', '#77311D', '#E0A387', '#5C3B2E'] },
  { key: 'shirt', name: 'Shirt', from: ['#9287FF'], swatches: ['#9287FF', '#6BD9E9', '#F4D150', '#FC909F', '#171921'] },
] as const;
type TintKey = (typeof tints)[number]['key'];

type Start = { kind: 'preset'; name: string } | { kind: 'seed'; seed: string };
const start = ref<Start>({ kind: 'preset', name: 'example' });
const changed = ref<AvatarParts>({});
const tint = ref<Partial<Record<TintKey, string>>>({});
const size = ref(96);
const title = ref('');
const slot = ref<Slot>('hair');
const tab = ref<'js' | 'html' | 'element' | 'server' | 'svg'>('js');
const copied = ref('');
const seedText = ref('');

const colors = computed(() => {
  const map: Record<string, string> = {};
  for (const t of tints) {
    const to = tint.value[t.key];
    if (to && to.toUpperCase() !== t.from[0]) for (const from of t.from) map[from] = to;
  }
  return Object.keys(map).length ? map : undefined;
});

/** The options that draw the avatar on screen, and that the code gives. */
const options = computed<AvatarOptions>(() => {
  const o: AvatarOptions = start.value.kind === 'preset'
    ? { preset: start.value.name, ...(Object.keys(changed.value).length ? { parts: { ...changed.value } } : {}) }
    : { parts: { ...partsFromSeed(start.value.seed), ...changed.value } };
  if (colors.value) o.colors = colors.value;
  return o;
});
const drawn = computed(() => new Set(resolveParts(options.value)));
const current = (s: Slot) => resolveParts(options.value).find((p) => partsOf(s).includes(p)) ?? null;

// Drawing
const stage = ref<HTMLElement>();
function paint(el: Element | null, key: string, o: AvatarOptions, px: number, name?: string) {
  if (!(el instanceof HTMLElement) || el.dataset.k === key) return;
  el.dataset.k = key;
  el.replaceChildren(avatar({ ...o, size: px, title: name }));
}
function draw() {
  stage.value?.replaceChildren(avatar({ ...options.value, size: 240, title: title.value || 'Your avatar' }));
}
/** The avatar with one slot changed, for the picker. */
const withPart = (s: Slot, part: string | null): AvatarOptions => ({ ...options.value, parts: { ...(options.value.parts ?? {}), [s]: part } });

// Actions
function choose(s: Slot, part: string | null) {
  changed.value = { ...changed.value, [s]: part };
}
function fromPreset(name: string) {
  start.value = { kind: 'preset', name };
  changed.value = {};
  tint.value = {};
}
function fromSeed(seed: string) {
  start.value = { kind: 'seed', seed: seed || 'nervure' };
  changed.value = {};
}
function randomAll() {
  const seed = Math.random().toString(36).slice(2, 8);
  seedText.value = seed;
  fromSeed(seed);
  const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
  tint.value = Object.fromEntries(tints.map((t) => [t.key, pick(t.swatches)]));
}
function randomSlot(s: Slot) {
  const list: (string | null)[] = [...partsOf(s), ...(required.includes(s) ? [] : [null])];
  const others = list.filter((p) => p !== current(s));
  choose(s, others[Math.floor(Math.random() * others.length)] ?? null);
}
function setTint(key: TintKey, value: string) {
  tint.value = { ...tint.value, [key]: value };
}

// Code
const q = (v: string) => `'${v.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
const partsLines = (p: AvatarParts, pad: string) =>
  Object.entries(p).map(([k, v]) => `${pad}${k}: ${v == null ? 'null' : q(v)},`);
function optionsCode(pad: string): string {
  const lines: string[] = [];
  if (start.value.kind === 'preset') {
    lines.push(`${pad}preset: ${q(start.value.name)},`);
    if (Object.keys(changed.value).length) lines.push(`${pad}parts: {`, ...partsLines(changed.value, pad + '  '), `${pad}},`);
  } else if (Object.keys(changed.value).length) {
    lines.push(`${pad}parts: {`, `${pad}  ...partsFromSeed(${q(start.value.seed)}),`, ...partsLines(changed.value, pad + '  '), `${pad}},`);
  } else lines.push(`${pad}parts: partsFromSeed(${q(start.value.seed)}),`);
  if (colors.value) lines.push(`${pad}colors: { ${Object.entries(colors.value).map(([f, t]) => `${q(f)}: ${q(t)}`).join(', ')} },`);
  lines.push(`${pad}size: ${size.value},`);
  if (title.value) lines.push(`${pad}title: ${q(title.value)},`);
  return lines.join('\n');
}
const needsSeed = computed(() => start.value.kind === 'seed');
const svgText = computed(() => avatarSvg({ ...options.value, size: size.value, title: title.value || undefined }));
function elementCode(): string {
  const a: string[] = [];
  if (start.value.kind === 'preset') {
    a.push(`preset="${start.value.name}"`);
    for (const [k, v] of Object.entries(changed.value)) a.push(`${attrs[k as Slot]}="${v ?? 'none'}"`);
  } else {
    // A web component has no partsFromSeed: every slot is written out
    const all = { ...partsFromSeed(start.value.seed), ...changed.value };
    for (const s of slots) if (s in all) a.push(`${attrs[s]}="${all[s] ?? 'none'}"`);
  }
  a.push(`size="${size.value}"`);
  if (title.value) a.push(`title="${title.value.replace(/"/g, '&quot;')}"`);
  const note = colors.value ? '<!-- The web component does not swap colours: use avatar() or avatarSvg() for this one. -->\n' : '';
  return `${note}<script type="module">import '@nervure/avatars/element';<\/script>\n\n<nv-avatar\n  ${a.join('\n  ')}\n></nv-avatar>`;
}
const code = computed(() => {
  const imp = needsSeed.value ? 'avatar, partsFromSeed' : 'avatar';
  switch (tab.value) {
    case 'js':
      return `import { ${imp} } from '@nervure/avatars';\n\ndocument.body.append(avatar({\n${optionsCode('  ')}\n}));`;
    case 'html':
      return `<script src="https://cdn.jsdelivr.net/npm/@nervure/avatars/cdn/nervure-avatars.min.js"><\/script>\n<div id="avatar"></div>\n<script>\n  const { ${imp} } = nervureAvatars;\n  document.getElementById('avatar').append(avatar({\n${optionsCode('    ')}\n  }));\n<\/script>`;
    case 'element':
      return elementCode();
    case 'server':
      return `import { ${needsSeed.value ? 'avatarSvg, partsFromSeed' : 'avatarSvg'} } from '@nervure/avatars';\n\n// SVG markup, as text: a template, an e-mail, a file\nconst markup = avatarSvg({\n${optionsCode('  ')}\n});`;
    default:
      return svgText.value;
  }
});
async function copy(what: 'code' | 'link') {
  await navigator.clipboard.writeText(what === 'code' ? code.value : location.href);
  copied.value = what;
  setTimeout(() => { copied.value = ''; }, 1500);
}
function download() {
  const url = URL.createObjectURL(new Blob([svgText.value], { type: 'image/svg+xml' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = `${(title.value || (start.value.kind === 'seed' ? start.value.seed : start.value.name)).replace(/[^\w-]+/g, '-')}.svg`;
  a.click();
  URL.revokeObjectURL(url);
}

// The address keeps the avatar (?a=), so that a link opens it again. Not in #: VitePress reads it as an anchor
function save() {
  const state = { s: start.value, c: changed.value, t: tint.value, z: size.value, n: title.value };
  history.replaceState(history.state, '', `${location.pathname}?a=${encodeURIComponent(JSON.stringify(state))}`);
}
function load() {
  const saved = new URLSearchParams(location.search).get('a');
  if (!saved) return;
  try {
    const state = JSON.parse(saved) as { s: Start; c: AvatarParts; t: Record<string, string>; z: number; n: string };
    if (state.s.kind === 'preset' && !(state.s.name in presets)) return;
    for (const [k, v] of Object.entries(state.c ?? {})) if (!slots.includes(k as Slot) || (v != null && !partsOf(k as Slot).includes(v))) return;
    start.value = state.s;
    changed.value = state.c ?? {};
    tint.value = Object.fromEntries(Object.entries(state.t ?? {}).filter(([, v]) => /^#[0-9a-f]{6}$/i.test(v)));
    size.value = Number.isFinite(state.z) && state.z > 0 ? state.z : 96;
    title.value = typeof state.n === 'string' ? state.n : '';
    if (state.s.kind === 'seed') seedText.value = state.s.seed;
  } catch { /* a link from elsewhere: start from the default avatar */ }
}

onMounted(() => {
  load();
  draw();
});
watch([options, title], () => { draw(); save(); }, { deep: true });
watch(size, save);
</script>

<template>
  <div class="nv-maker">
    <div class="nv-maker-top">
      <div class="nv-maker-stage">
        <div ref="stage" class="nv-maker-avatar" />
        <div class="nv-maker-actions">
          <button type="button" class="nv-maker-main" @click="randomAll">Random avatar</button>
          <button type="button" @click="download">Download SVG</button>
          <button type="button" @click="copy('link')">{{ copied === 'link' ? 'Link copied' : 'Copy link' }}</button>
        </div>
      </div>

      <div class="nv-maker-side">
        <h3>Start from</h3>
        <div class="nv-maker-presets">
          <button v-for="name in Object.keys(presets)" :key="name" type="button" :aria-pressed="start.kind === 'preset' && start.name === name" :title="name" @click="fromPreset(name)">
            <span :ref="(el) => paint(el as Element, name, { preset: name }, 56, name)" />
          </button>
        </div>
        <label class="nv-maker-field">A name or an e-mail: the same text always gives the same avatar
          <input v-model="seedText" placeholder="ada@example.org" @input="fromSeed(seedText)" />
        </label>

        <h3>Colours</h3>
        <div v-for="t in tints" :key="t.key" class="nv-maker-tint">
          <span>{{ t.name }}</span>
          <button v-for="c in t.swatches" :key="c" type="button" class="nv-maker-swatch" :style="{ background: c }" :aria-label="`${t.name} ${c}`" :aria-pressed="(tint[t.key] ?? t.from[0]).toUpperCase() === c" @click="setTint(t.key, c)" />
          <input type="color" :value="tint[t.key] ?? t.from[0]" :aria-label="`${t.name}, any colour`" @input="setTint(t.key, ($event.target as HTMLInputElement).value)" />
        </div>
        <p v-if="drawn.has('background-2') && tint.shirt" class="nv-maker-hint">The purple background uses the shirt colour of the drawing: it changes with it.</p>

        <h3>Size and name</h3>
        <div class="nv-maker-row">
          <label class="nv-maker-field">Size (px) <input v-model.number="size" type="number" min="16" max="1024" /></label>
          <label class="nv-maker-field">Accessible name <input v-model="title" placeholder="Ada" /></label>
        </div>
      </div>
    </div>

    <h3>Parts</h3>
    <div class="nv-maker-slots" role="tablist" aria-label="Slot">
      <button v-for="s in slots" :key="s" type="button" role="tab" :aria-selected="slot === s" @click="slot = s">{{ names[s] }}</button>
    </div>
    <div class="nv-maker-parts">
      <button type="button" class="nv-maker-dice" @click="randomSlot(slot)">Random {{ names[slot].toLowerCase() }}</button>
      <button v-if="!required.includes(slot)" type="button" :aria-pressed="current(slot) === null" @click="choose(slot, null)">
        <span :ref="(el) => paint(el as Element, `${slot}:none:${JSON.stringify(options)}`, withPart(slot, null), 72)" />
        <small>none</small>
      </button>
      <button v-for="p in partsOf(slot)" :key="p" type="button" :aria-pressed="current(slot) === p" @click="choose(slot, p)">
        <span :ref="(el) => paint(el as Element, `${p}:${JSON.stringify(options)}`, withPart(slot, p), 72)" />
        <small>{{ label(p) }}</small>
      </button>
    </div>

    <h3>The code of this avatar</h3>
    <div class="nv-maker-code">
      <div class="nv-maker-code-bar" role="tablist" aria-label="Code">
        <button type="button" role="tab" :aria-selected="tab === 'js'" @click="tab = 'js'">JavaScript</button>
        <button type="button" role="tab" :aria-selected="tab === 'html'" @click="tab = 'html'">HTML (CDN)</button>
        <button type="button" role="tab" :aria-selected="tab === 'element'" @click="tab = 'element'">Web component</button>
        <button type="button" role="tab" :aria-selected="tab === 'server'" @click="tab = 'server'">Server</button>
        <button type="button" role="tab" :aria-selected="tab === 'svg'" @click="tab = 'svg'">SVG</button>
        <button type="button" class="nv-maker-copy" @click="copy('code')">{{ copied === 'code' ? 'Copied' : 'Copy' }}</button>
      </div>
      <pre><code>{{ code }}</code></pre>
    </div>
  </div>
</template>

<style scoped>
.nv-maker h3 { margin: 20px 0 8px; font-size: 15px; }
.nv-maker-top { display: grid; grid-template-columns: minmax(240px, 280px) 1fr; gap: 28px; margin-top: 16px; }
.nv-maker-stage { display: flex; flex-direction: column; gap: 12px; align-items: center; }
.nv-maker-avatar { width: 240px; height: 240px; }
.nv-maker-actions { display: flex; flex-wrap: wrap; gap: 8px; justify-content: center; }
.nv-maker-side h3:first-child { margin-top: 0; }
.nv-maker-presets { display: flex; flex-wrap: wrap; gap: 8px; }
.nv-maker-presets button { padding: 2px; border-radius: 50%; line-height: 0; }
.nv-maker-field { display: flex; flex-direction: column; gap: 4px; margin-top: 10px; font-size: 13px; color: var(--vp-c-text-2); }
.nv-maker-row { display: flex; flex-wrap: wrap; gap: 12px; }
.nv-maker-row .nv-maker-field { margin-top: 0; }
.nv-maker-tint { display: flex; align-items: center; gap: 6px; margin: 6px 0; font-size: 13px; color: var(--vp-c-text-2); }
.nv-maker-tint > span { width: 44px; }
.nv-maker-swatch { width: 24px; height: 24px; padding: 0; border-radius: 50%; }
.nv-maker-tint input[type='color'] { width: 30px; height: 26px; padding: 0 2px; }
.nv-maker-hint { margin: 4px 0 0; font-size: 12px; color: var(--vp-c-text-3); }
.nv-maker-slots { display: flex; flex-wrap: wrap; gap: 4px; }
.nv-maker-slots button { padding: 4px 10px; font-size: 13px; }
.nv-maker-slots button[aria-selected='true'] { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.nv-maker-parts { display: grid; grid-template-columns: repeat(auto-fill, minmax(92px, 1fr)); gap: 8px; margin-top: 10px; }
.nv-maker-parts button { display: flex; flex-direction: column; align-items: center; gap: 4px; padding: 8px 4px; }
.nv-maker-parts small { font-size: 12px; color: var(--vp-c-text-2); text-transform: capitalize; }
.nv-maker-dice { justify-content: center; font-size: 13px; }
.nv-maker button { border: 1px solid var(--vp-c-divider); border-radius: 8px; background: var(--vp-c-bg); font-size: 14px; }
.nv-maker-actions button, .nv-maker-dice { padding: 6px 12px; }
.nv-maker button:hover { border-color: var(--vp-c-brand-1); }
.nv-maker button[aria-pressed='true'] { border-color: var(--vp-c-brand-1); box-shadow: 0 0 0 2px var(--vp-c-brand-soft); }
.nv-maker-main { background: var(--vp-c-brand-1) !important; color: var(--vp-c-white); border-color: var(--vp-c-brand-1) !important; }
.nv-maker input { padding: 6px 8px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 14px; }
.nv-maker-code { border: 1px solid var(--vp-c-divider); border-radius: 8px; overflow: hidden; background: var(--vp-c-bg-soft); }
.nv-maker-code-bar { display: flex; flex-wrap: wrap; gap: 4px; padding: 6px 8px; border-bottom: 1px solid var(--vp-c-divider); }
.nv-maker-code-bar button { padding: 3px 10px; font-size: 13px; border-color: transparent; background: transparent; color: var(--vp-c-text-2); }
.nv-maker-code-bar button[aria-selected='true'] { background: var(--vp-c-bg); color: var(--vp-c-text-1); border-color: var(--vp-c-divider); }
.nv-maker-copy { margin-left: auto; }
.nv-maker-code pre { margin: 0; padding: 14px; overflow: auto; max-height: 420px; font: 13px/1.55 var(--vp-font-family-mono); }
@media (max-width: 720px) { .nv-maker-top { grid-template-columns: 1fr; } }
</style>
