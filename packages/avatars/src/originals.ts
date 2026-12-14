import { frames } from './frames.ts';

/** The names of the avatars of the Figma file: `example`, `sample-1` to `sample-6`. */
export const originals: string[] = Object.keys(frames);

let count = 0;
const escape = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/**
 * An avatar of the Figma file, exactly as exported from it (with the colours and swaps the file gives its parts).
 * Only the size, the accessible name and the ids (made unique in the page) change.
 */
export function originalSvg(name: string, options: { size?: number; title?: string } = {}): string {
  const svg = frames[name];
  if (!svg) throw new Error(`@nervure/avatars: no avatar "${name}" in the file (${originals.join(', ')})`);
  const prefix = `nvo${(count++).toString(36)}-`;
  const size = String(options.size ?? 380);
  const label = options.title ? ` role="img" aria-label="${escape(options.title)}"` : ' aria-hidden="true"';
  const title = options.title ? `<title>${escape(options.title)}</title>` : '';
  return svg
    .replace(/\bid="([^"]+)"/g, (_, id: string) => `id="${prefix}${id}"`)
    .replace(/url\(#([^)]+)\)/g, (_, id: string) => `url(#${prefix}${id})`)
    .replace(/xlink:href="#([^"]+)"/g, (_, id: string) => `xlink:href="#${prefix}${id}"`)
    .replace(/^<svg width="[\d.]+" height="[\d.]+"/, `<svg width="${size}" height="${size}"${label}`)
    .replace(/^(<svg[^>]*>)/, `$1${title}`);
}
