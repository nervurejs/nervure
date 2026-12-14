<script setup lang="ts">
// The avatars page: the 7 avatars of the Figma file, then an avatar made part by part, or from a name.
import { computed, onMounted, ref, watch } from 'vue';
import { avatar, partsFromSeed, partsOf, slots, type AvatarParts, type Slot } from '@nervure/avatars';
import { originalSvg, originals } from '@nervure/avatars/originals';

const names: Record<Slot, string> = { background: 'Background', neck: 'Neck', base: 'Head', facialHair: 'Facial hair', mouth: 'Mouth', eyebrows: 'Eyebrows', hair: 'Hair', eyes: 'Eyes', glasses: 'Glasses', nose: 'Nose', ear: 'Ear', earRing: 'Ear ring', shirt: 'Shirt' };
const label = (part: string) => part.replace(/^(facial-hair|ear-ring|[a-z]+)-/, '').replace(/-/g, ' ');

const gallery = ref<HTMLElement>();
const stage = ref<HTMLElement>();
const seed = ref('');
const chosen = ref<AvatarParts>({ ...partsFromSeed('nervure') });

function draw() {
  stage.value?.replaceChildren(avatar({ parts: chosen.value, size: 220, title: seed.value || 'Avatar' }));
}
function fromSeed() {
  chosen.value = partsFromSeed(seed.value || 'nervure');
}
function random() {
  seed.value = Math.random().toString(36).slice(2, 8);
  fromSeed();
}
const code = computed(() => {
  const set = Object.entries(chosen.value).filter(([, v]) => v !== undefined).map(([k, v]) => `    ${k}: ${v === null ? 'null' : `'${v}'`},`);
  return `import { avatar } from '@nervure/avatars';\n\ndocument.body.append(avatar({\n  size: 96,\n  parts: {\n${set.join('\n')}\n  },\n}));`;
});

onMounted(() => {
  const parser = new DOMParser();
  gallery.value?.replaceChildren(
    ...originals.map((name) => {
      const figure = document.createElement('figure');
      const svg = parser.parseFromString(originalSvg(name, { size: 120, title: name }), 'image/svg+xml').documentElement;
      const caption = document.createElement('figcaption');
      caption.textContent = name;
      figure.append(document.importNode(svg, true), caption);
      return figure;
    }),
  );
  draw();
});
watch(chosen, draw, { deep: true });
watch(seed, fromSeed);
</script>

<template>
  <div class="nv-avatars">
    <h2 id="the-file">The avatars of the file</h2>
    <p><code>originalSvg(name)</code> gives them as Figma exports them.</p>
    <div ref="gallery" class="nv-avatars-gallery" />

    <h2 id="make-one">Make one</h2>
    <div class="nv-avatars-maker">
      <div class="nv-avatars-stage">
        <div ref="stage" />
        <label>From a name or an e-mail <input v-model="seed" placeholder="ada@example.org" /></label>
        <button type="button" @click="random">Another one</button>
      </div>
      <div class="nv-avatars-parts">
        <label v-for="slot in slots" :key="slot">
          {{ names[slot] }}
          <select v-model="chosen[slot]">
            <option :value="null">none</option>
            <option v-for="p in partsOf(slot)" :key="p" :value="p">{{ label(p) }}</option>
          </select>
        </label>
      </div>
    </div>
    <div class="language-js"><pre><code>{{ code }}</code></pre></div>
  </div>
</template>

<style scoped>
.nv-avatars-gallery { display: flex; flex-wrap: wrap; gap: 16px; margin: 16px 0 8px; }
.nv-avatars-gallery :deep(figure) { margin: 0; text-align: center; font-size: 13px; color: var(--vp-c-text-2); }
.nv-avatars-maker { display: grid; grid-template-columns: minmax(220px, 260px) 1fr; gap: 24px; margin: 16px 0; }
.nv-avatars-stage { display: flex; flex-direction: column; gap: 10px; align-items: flex-start; }
.nv-avatars-stage label, .nv-avatars-parts label { display: flex; flex-direction: column; gap: 4px; font-size: 13px; color: var(--vp-c-text-2); }
.nv-avatars-parts { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; align-content: start; }
.nv-avatars input, .nv-avatars select { padding: 6px 8px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 14px; }
.nv-avatars button { padding: 6px 12px; border: 1px solid var(--vp-c-divider); border-radius: 6px; font-size: 14px; }
.nv-avatars button:hover { border-color: var(--vp-c-brand-1); }
@media (max-width: 640px) { .nv-avatars-maker { grid-template-columns: 1fr; } }
</style>
