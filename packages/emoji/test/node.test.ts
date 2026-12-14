// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { emojiSvg } from '../src/node.ts';

describe('node', () => {
  it('reads the SVG of the package', () => {
    expect(emojiSvg('pizza', { style: 'flat' })).toMatch(/^<svg/);
    expect(emojiSvg('👍🏽', { style: 'flat' })).toMatch(/^<svg/);
    expect(emojiSvg('pizza', { style: 'high-contrast' })).toMatch(/^<svg/);
  });
});
