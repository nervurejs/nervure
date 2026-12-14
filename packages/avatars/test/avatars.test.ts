import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  avatar,
  avatarCss,
  avatarSvg,
  parts,
  partsFromSeed,
  partsOf,
  presets,
  resolveParts,
  slots,
} from '../src/index.ts';
import '../src/element.ts';

const dir = join(process.cwd(), 'svg/parts');
const parse = (markup: string) => new DOMParser().parseFromString(markup, 'image/svg+xml');

describe('parts', () => {
  it('holds every file of svg/parts, unchanged', () => {
    const files = readdirSync(dir).filter((f) => f.endsWith('.svg'));
    expect(Object.keys(parts)).toHaveLength(files.length);
    expect(files.length).toBe(46);
    for (const f of files) {
      const svg = readFileSync(join(dir, f), 'utf8');
      expect(svg).toContain(parts[f.slice(0, -4)].body);
    }
  });

  it('gives every part a slot and a place', () => {
    for (const [name, p] of Object.entries(parts)) {
      expect(slots, name).toContain(p.slot);
      expect(Number.isFinite(p.x + p.y + p.dx + p.dy + p.width + p.height), name).toBe(true);
    }
  });
});

describe('avatarSvg', () => {
  it('draws every preset as valid SVG, without NaN', () => {
    for (const preset of Object.keys(presets)) {
      const svg = avatarSvg({ preset });
      expect(svg).not.toContain('NaN');
      expect(parse(svg).querySelector('parsererror')).toBeNull();
    }
  });

  it('keeps the drawing order of the preset', () => {
    expect(resolveParts({ preset: 'sample-4' })).toEqual(presets['sample-4'].map((p) => p.part));
  });

  it('replaces, removes and adds parts by slot', () => {
    const list = resolveParts({
      preset: 'example',
      parts: { hair: 'hair-pixie', ear: null, glasses: 'glasses-round' },
    });
    expect(list).toContain('hair-pixie');
    expect(list).not.toContain('hair-mr-t');
    expect(list.some((n) => parts[n].slot === 'ear')).toBe(false);
    expect(list.indexOf('glasses-round')).toBeGreaterThan(list.indexOf('eyes-smiling'));
    expect(() => resolveParts({ parts: { hair: 'nose-round' } })).toThrow();
  });

  it('makes ids unique, so two avatars can share a page', () => {
    const ids = [avatarSvg(), avatarSvg()].join('').match(/id="[^"]+"/g)!;
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('is decorative without a title and named with one, escaped', () => {
    expect(avatarSvg()).toContain('aria-hidden="true"');
    const named = avatarSvg({ title: 'Ada <3' });
    expect(named).toContain('aria-label="Ada &lt;3"');
    expect(parse(named).querySelector('title')!.textContent).toBe('Ada <3');
  });

  it('swaps colours and ignores values that are not colours', () => {
    expect(avatarSvg({ colors: { '#AC6651': '#F9C9B6' } })).toContain('#F9C9B6');
    expect(avatarSvg({ colors: { '#AC6651': '"><script>' } })).not.toContain('<script>');
  });
});

describe('partsFromSeed', () => {
  it('is stable and draws', () => {
    expect(partsFromSeed('ada@example.org')).toEqual(partsFromSeed('ada@example.org'));
    for (const seed of ['a', 'b', 'Grace', '42'])
      expect(avatarSvg({ parts: partsFromSeed(seed) })).not.toContain('NaN');
    for (const slot of slots) expect(partsOf(slot).length, slot).toBeGreaterThan(0);
  });
});

describe('DOM', () => {
  it('builds an element and a web component', () => {
    expect(avatar().tagName.toLowerCase()).toBe('svg');
    const el = document.createElement('nv-avatar');
    el.setAttribute('preset', 'sample-2');
    el.setAttribute('hair', 'none');
    document.body.append(el);
    expect(el.querySelector('svg')).not.toBeNull();
    const xml = new XMLSerializer().serializeToString(el.querySelector('svg')!);
    expect(xml).not.toContain('Danny');
    expect(xml.length).toBeLessThan(new XMLSerializer().serializeToString(avatar({ preset: 'sample-2' })).length);
  });
});

describe('preset colours', () => {
  it('swaps all colours of a part at once', () => {
    // Eyes/Smiling in the example: #D2EFF3 → #171921 and #171921 → #000000
    const svg = avatarSvg({ preset: 'example' });
    expect(svg).toContain('#6BD9E9');
    const eyes = svg.slice(svg.indexOf('eyes-smiling') - 200, svg.indexOf('eyes-smiling') + 2000);
    expect(eyes).not.toContain('#D2EFF3');
  });
});

describe('originals', () => {
  it('gives the avatars of the file as exported, ids made unique', async () => {
    const { originalSvg, originals } = await import('../src/originals.ts');
    expect(originals).toHaveLength(7);
    for (const name of originals) {
      const file = readFileSync(join(process.cwd(), `svg/avatars/${name}.svg`), 'utf8');
      const svg = originalSvg(name, { size: 96, title: 'Ada' });
      expect(parse(svg).querySelector('parsererror')).toBeNull();
      expect(svg).toContain('width="96"');
      // Same drawing: the paths are the file's paths
      expect(svg.match(/ d="[^"]+"/g)).toEqual(file.match(/ d="[^"]+"/g));
    }
    expect(() => originalSvg('nobody')).toThrow();
  });
});

describe('animate', () => {
  it('stays still and unchanged without animate', () => {
    const svg = avatarSvg({ preset: 'sample-2' });
    expect(svg).not.toContain('class="nva');
    expect(svg).not.toContain('<g class="nva-p');
  });

  it('wraps every part in a moving group, in drawing order', () => {
    for (const animate of ['load', 'hover', 'click', 'loop'] as const) {
      const svg = avatarSvg({ preset: 'sample-1', animate });
      const doc = parse(svg);
      expect(doc.querySelector('parsererror')).toBeNull();
      expect(doc.documentElement.getAttribute('data-animate')).toBe(animate);
      expect(doc.querySelectorAll('.nva-p')).toHaveLength(resolveParts({ preset: 'sample-1' }).length);
      expect(doc.querySelector('.nva-b .nva-eyes')).not.toBeNull();
      expect(svg).not.toContain('NaN');
    }
  });

  it('embeds the stylesheet only when asked', () => {
    expect(avatarSvg({ animate: 'loop' })).not.toContain('<style>');
    expect(avatarSvg({ animate: 'loop', css: true })).toContain(`<style>${avatarCss}</style>`);
    expect(avatarSvg({ animate: 'loop', css: true, title: 'Ada' })).toMatch(/<title>Ada<\/title><style>/);
  });

  it('refuses an unknown trigger', () => {
    expect(() => avatarSvg({ animate: 'wiggle' as never })).toThrow(/no trigger/);
  });

  it('adds the stylesheet once to the page, and the web component passes animate', () => {
    avatar({ animate: 'hover' });
    avatar({ animate: 'click' });
    expect(document.querySelectorAll('#nv-avatars-style')).toHaveLength(1);
    const el = document.createElement('nv-avatar');
    el.setAttribute('animate', 'hover');
    document.body.append(el);
    expect(el.querySelector('svg')?.getAttribute('data-animate')).toBe('hover');
    expect(el.classList.contains('nv-avatar-trigger')).toBe(true);
    el.remove();
  });
});
