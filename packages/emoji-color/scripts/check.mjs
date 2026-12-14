// The package holds only files: check that every color emoji of @nervure/emoji has its SVG here.
import { existsSync, readFileSync, readdirSync } from 'node:fs';

const pkg = new URL('../', import.meta.url);
const list = JSON.parse(readFileSync(new URL('../emoji/svg/emoji.json', pkg), 'utf8'));
const tones = JSON.parse(readFileSync(new URL('../emoji/svg/tones.json', pkg), 'utf8'));
const names = ['light', 'medium-light', 'medium', 'medium-dark', 'dark'];
const missing = [];
for (const e of list) {
  const files = [e.slug, ...(tones[e.slug] ? names.map((t) => `${e.slug}-${t}`) : [])];
  for (const f of files) if (!existsSync(new URL(`svg/color/${f}.svg`, pkg))) missing.push(f);
}
const count = readdirSync(new URL('svg/color/', pkg)).length;
if (missing.length)
  throw new Error(`@nervure/emoji-color: ${missing.length} files missing, first ${missing.slice(0, 5).join(', ')}`);
const own = JSON.parse(readFileSync(new URL('package.json', pkg), 'utf8')).version;
const emoji = JSON.parse(readFileSync(new URL('../emoji/package.json', pkg), 'utf8')).version;
if (own !== emoji) throw new Error(`@nervure/emoji-color ${own} must have the version of @nervure/emoji (${emoji})`);
console.log(`svg/color: ${count} files, every emoji present`);
