import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { emojiPath } from './index.ts';
import type { EmojiOptions } from './types.ts';

const own = join(dirname(fileURLToPath(import.meta.url)), '..');

function colorRoot(): string {
  try {
    return dirname(createRequire(import.meta.url).resolve('@nervure/emoji-color/package.json'));
  } catch {
    throw new Error(
      '@nervure/emoji: the color style is in @nervure/emoji-color. Install it (same version), or pass style "flat" or "high-contrast".',
    );
  }
}

/** The SVG markup of the emoji, read from the installed packages (Node, build tools, server rendering). */
export function emojiSvg(nameOrGlyph: string, options: Omit<EmojiOptions, 'base' | 'size'> = {}): string {
  const path = emojiPath(nameOrGlyph, options);
  return readFileSync(join(path.startsWith('svg/color/') ? colorRoot() : own, path), 'utf8');
}
