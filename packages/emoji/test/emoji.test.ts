import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  emoji,
  emojiCss,
  emojiMotion,
  emojiPath,
  emojiUrl,
  emojis,
  getEmoji,
  groups,
  motions,
  replaceEmoji,
  search,
  version,
} from '../src/index.ts';
import '../src/element.ts';

// The color files are in the package next door, @nervure/emoji-color
const file = (p: string) => existsSync(join(process.cwd(), p.startsWith('svg/color/') ? '../emoji-color' : '.', p));

describe('data', () => {
  it('has the 1,595 emoji of Fluent and their 9 groups', () => {
    expect(emojis).toHaveLength(1595);
    expect(groups).toHaveLength(9);
    expect(new Set(emojis.map((e) => e.slug)).size).toBe(1595);
  });

  it('has a file for every emoji, style and skin tone', () => {
    for (const e of emojis) {
      for (const style of ['color', 'flat', 'high-contrast'] as const)
        expect(file(emojiPath(e.slug, { style })), `${e.slug} ${style}`).toBe(true);
      if (e.tones)
        for (const tone of ['light', 'medium-light', 'medium', 'medium-dark', 'dark'] as const)
          for (const style of ['color', 'flat'] as const)
            expect(file(emojiPath(e.slug, { style, tone })), `${e.slug} ${tone}`).toBe(true);
    }
  });
});

describe('lookup', () => {
  it('finds an emoji by name, glyph, and glyph with a skin tone', () => {
    expect(getEmoji('thumbs-up')!.glyph).toBe('👍');
    expect(getEmoji('👍')!.slug).toBe('thumbs-up');
    expect(getEmoji('👍🏽')).toMatchObject({ slug: 'thumbs-up', tone: 'medium' });
    expect(getEmoji('❤️')!.slug).toBe('red-heart');
    expect(getEmoji('❤')!.slug).toBe('red-heart');
    expect(getEmoji('nothing')).toBeUndefined();
  });

  it('searches names and keywords, best first', () => {
    expect(search('thumbs up')[0].slug).toBe('thumbs-up');
    expect(search('pizza').map((e) => e.slug)).toContain('pizza');
    expect(search('')).toEqual([]);
  });

  it('gives paths and URLs', () => {
    expect(emojiPath('👍🏽', { style: 'flat' })).toBe('svg/flat/thumbs-up-medium.svg');
    expect(emojiPath('thumbs-up', { style: 'high-contrast', tone: 'dark' })).toBe('svg/high-contrast/thumbs-up.svg');
    expect(emojiUrl('pizza')).toBe(`https://cdn.jsdelivr.net/npm/@nervure/emoji-color@${version}/svg/color/pizza.svg`);
    expect(emojiUrl('pizza', { style: 'flat' })).toBe(
      `https://cdn.jsdelivr.net/npm/@nervure/emoji@${version}/svg/flat/pizza.svg`,
    );
    expect(emojiUrl('pizza', { base: '/vendor/emoji', style: 'flat' })).toBe('/vendor/emoji/svg/flat/pizza.svg');
    expect(() => emojiPath('nothing')).toThrow();
  });
});

describe('DOM', () => {
  it('makes an image with the glyph as its text', () => {
    const img = emoji('😀', { size: 20 });
    expect(img.alt).toBe('😀');
    expect(img.width).toBe(20);
  });

  it('replaces the emoji of a text, and leaves code alone', () => {
    const div = document.createElement('div');
    div.append('Bravo 👍🏽 et merci ❤️ !');
    const code = document.createElement('code');
    code.textContent = '🍕';
    div.append(code);
    expect(replaceEmoji(div, { style: 'flat' })).toBe(2);
    const imgs = div.querySelectorAll('img');
    expect(imgs).toHaveLength(2);
    expect(imgs[0].getAttribute('src')).toContain('svg/flat/thumbs-up-medium.svg');
    expect(div.textContent).toBe('Bravo  et merci  !🍕');
  });

  it('draws <nv-emoji>', () => {
    const el = document.createElement('nv-emoji');
    el.setAttribute('name', 'pizza');
    el.setAttribute('emoji-style', 'flat');
    document.body.append(el);
    expect(el.querySelector('img')!.getAttribute('src')).toContain('svg/flat/pizza.svg');
  });
});

describe('animate', () => {
  it('gives each emoji the motion that suits it', () => {
    expect(emojiMotion('red-heart')).toBe('beat');
    expect(emojiMotion('🔔')).toBe('ring');
    expect(emojiMotion('waving-hand')).toBe('wave');
    expect(emojiMotion('fire')).toBe('flicker');
    expect(emojiMotion('rocket')).toBe('float');
    expect(emojiMotion('grinning-face')).toBe('bounce');
    expect(emojiMotion('party-popper')).toBe('tada');
    for (const e of emojis) expect(motions, e.slug).toContain(emojiMotion(e.slug));
  });

  it('has a rule for every motion, and loops that rest without moving the emoji', () => {
    for (const m of motions) expect(emojiCss).toContain(`[data-motion=${m}]`);
    expect(emojiCss).toContain('@keyframes nve-float-l{0%,60%{');
    expect(emojiCss).toContain('translate(4%,-10%)');
  });

  it('marks the image only when animated, and adds the stylesheet once', () => {
    expect(emoji('fire').dataset.animate).toBeUndefined();
    const img = emoji('fire', { animate: 'hover' });
    expect(img.dataset.animate).toBe('hover');
    expect(img.dataset.motion).toBe('flicker');
    expect(emoji('fire', { animate: 'loop', motion: 'spin' }).dataset.motion).toBe('spin');
    expect(document.querySelectorAll('#nv-emoji-style')).toHaveLength(1);
    expect(() => emoji('fire', { animate: 'wiggle' as never })).toThrow(/no trigger/);
    expect(() => emoji('fire', { animate: 'load', motion: 'wiggle' as never })).toThrow(/no motion/);
  });

  it('animates replaced emoji and the web component', () => {
    const div = document.createElement('div');
    div.textContent = 'Bravo 🎉';
    replaceEmoji(div, { animate: 'load' });
    expect(div.querySelector('img')?.dataset.motion).toBe('tada');
    const el = document.createElement('nv-emoji');
    el.setAttribute('name', 'bell');
    el.setAttribute('animate', 'click');
    document.body.append(el);
    expect(el.querySelector('img')?.dataset.motion).toBe('ring');
    el.remove();
  });
});
