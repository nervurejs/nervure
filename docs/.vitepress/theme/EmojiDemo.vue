<script setup lang="ts">
// The emoji page: every Fluent Emoji, by group or by search, in the three styles and the skin tones.
import { computed, ref } from 'vue';
import { withBase } from 'vitepress';
import { emojiUrl, emojis, groups, search, type Emoji, type EmojiStyle, type SkinTone } from '@nervure/emoji';

const styles: EmojiStyle[] = ['color', 'flat', 'high-contrast'];
const tones: SkinTone[] = ['default', 'light', 'medium-light', 'medium', 'medium-dark', 'dark'];
const swatch: Record<SkinTone, string> = { default: '#FFC83D', light: '#F7D7C4', 'medium-light': '#D8B094', medium: '#BB9167', 'medium-dark': '#8E562E', dark: '#613D30' };

const query = ref('');
const group = ref(groups[0]!);
const style = ref<EmojiStyle>('color');
const tone = ref<SkinTone>('default');
const picked = ref<Emoji>();
const base = withBase('/emoji-files');

const shown = computed(() => (query.value.trim() ? search(query.value, 300) : emojis.filter((e) => e.group === group.value)));
const url = (e: Emoji) => emojiUrl(e.slug, { style: style.value, tone: tone.value, base });
const name = (e: Emoji) => e.slug.replace(/-/g, ' ');
const code = computed(() => {
  const e = picked.value;
  if (!e) return '';
  const options = [style.value !== 'color' && `style: '${style.value}'`, e.tones && tone.value !== 'default' && `tone: '${tone.value}'`].filter(Boolean).join(', ');
  const attrs = [style.value !== 'color' && ` emoji-style="${style.value}"`, e.tones && tone.value !== 'default' && ` tone="${tone.value}"`].filter(Boolean).join('');
  return `emoji('${e.slug}'${options ? `, { ${options} }` : ''});\n<nv-emoji name="${e.slug}"${attrs}></nv-emoji>`;
});
</script>

<template>
  <div class="nv-emoji">
    <div class="nv-emoji-bar">
      <input v-model="query" type="search" placeholder="Search: heart, pizza, rocket…" aria-label="Search the emoji" />
      <div role="radiogroup" aria-label="Style" class="nv-emoji-seg">
        <button v-for="s in styles" :key="s" type="button" role="radio" :aria-checked="style === s" @click="style = s">{{ s }}</button>
      </div>
      <div role="radiogroup" aria-label="Skin tone" class="nv-emoji-tones">
        <button v-for="t in tones" :key="t" type="button" role="radio" :aria-checked="tone === t" :title="t" :style="{ background: swatch[t] }" @click="tone = t"><span class="visually-hidden">{{ t }}</span></button>
      </div>
    </div>
    <div v-if="!query.trim()" class="nv-emoji-groups">
      <button v-for="g in groups" :key="g" type="button" :aria-pressed="group === g" @click="group = g">{{ g }}</button>
    </div>
    <p class="nv-emoji-count">{{ shown.length }} emoji</p>
    <div class="nv-emoji-grid">
      <button v-for="e in shown" :key="e.slug" type="button" :title="name(e)" :aria-pressed="picked?.slug === e.slug" @click="picked = e">
        <img :src="url(e)" :alt="e.glyph" width="40" height="40" loading="lazy" decoding="async" />
      </button>
    </div>
    <div v-if="picked" class="nv-emoji-picked" aria-live="polite">
      <img :src="url(picked)" :alt="picked.glyph" width="96" height="96" />
      <div>
        <h3>{{ name(picked) }} <span>{{ picked.glyph }}</span></h3>
        <p>{{ picked.group }} · U+{{ picked.unicode.toUpperCase().replace(/ /g, ' U+') }}<template v-if="picked.tones"> · skin tones</template></p>
        <p v-if="picked.keywords.length" class="nv-emoji-keys">{{ picked.keywords.join(', ') }}</p>
        <pre><code>{{ code }}</code></pre>
      </div>
    </div>
  </div>
</template>

<style scoped>
.nv-emoji-bar { display: flex; flex-wrap: wrap; gap: 12px; align-items: center; margin: 16px 0 8px; }
.nv-emoji-bar input { flex: 1 1 220px; padding: 8px 10px; border: 1px solid var(--vp-c-divider); border-radius: 6px; background: var(--vp-c-bg); color: var(--vp-c-text-1); font-size: 15px; }
.nv-emoji-seg { display: flex; border: 1px solid var(--vp-c-divider); border-radius: 6px; overflow: hidden; }
.nv-emoji-seg button { padding: 6px 10px; font-size: 13px; }
.nv-emoji-seg button[aria-checked='true'] { background: var(--vp-c-brand-soft); color: var(--vp-c-brand-1); }
.nv-emoji-tones { display: flex; gap: 6px; }
.nv-emoji-tones button { width: 22px; height: 22px; border-radius: 50%; border: 2px solid transparent; }
.nv-emoji-tones button[aria-checked='true'] { border-color: var(--vp-c-text-1); }
.nv-emoji-groups { display: flex; flex-wrap: wrap; gap: 6px; }
.nv-emoji-groups button { padding: 4px 10px; border: 1px solid var(--vp-c-divider); border-radius: 999px; font-size: 13px; }
.nv-emoji-groups button[aria-pressed='true'] { border-color: var(--vp-c-brand-1); color: var(--vp-c-brand-1); }
.nv-emoji-count { font-size: 13px; color: var(--vp-c-text-2); }
.nv-emoji-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(52px, 1fr)); gap: 4px; max-height: 480px; overflow: auto; padding: 4px; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.nv-emoji-grid button { display: grid; place-items: center; aspect-ratio: 1; border-radius: 6px; }
.nv-emoji-grid button:hover, .nv-emoji-grid button[aria-pressed='true'] { background: var(--vp-c-bg-soft); }
.nv-emoji-picked { display: flex; gap: 20px; align-items: flex-start; margin-top: 16px; padding: 16px; border: 1px solid var(--vp-c-divider); border-radius: 8px; }
.nv-emoji-picked h3 { margin: 0; text-transform: capitalize; }
.nv-emoji-picked p { margin: 4px 0; font-size: 14px; color: var(--vp-c-text-2); }
.nv-emoji-picked pre { margin: 8px 0 0; padding: 10px; border-radius: 6px; background: var(--vp-c-bg-soft); font-size: 13px; overflow-x: auto; }
.nv-emoji-keys { font-style: italic; }
@media (max-width: 640px) { .nv-emoji-picked { flex-direction: column; } }
</style>
