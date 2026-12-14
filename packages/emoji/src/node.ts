import { readFileSync } from 'node:fs';
import { emojiPath } from './index.ts';
import type { EmojiOptions } from './types.ts';

/** The SVG markup of the emoji, read from the package (Node, build tools, server rendering). */
export function emojiSvg(nameOrGlyph: string, options: Omit<EmojiOptions, 'base' | 'size'> = {}): string {
  return readFileSync(new URL(`../${emojiPath(nameOrGlyph, options)}`, import.meta.url), 'utf8');
}
