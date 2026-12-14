import { avatar } from './index.ts';
import { play } from './animate.ts';
import type { AvatarParts, Slot, Trigger } from './types.ts';

const slotAttrs: Record<string, Slot> = {
  background: 'background',
  neck: 'neck',
  base: 'base',
  'facial-hair': 'facialHair',
  mouth: 'mouth',
  eyebrows: 'eyebrows',
  hair: 'hair',
  eyes: 'eyes',
  glasses: 'glasses',
  nose: 'nose',
  ear: 'ear',
  'ear-ring': 'earRing',
  shirt: 'shirt',
};

/** `<nv-avatar preset="sample-1" hair="hair-pixie" size="96" title="Ada" animate="hover">`. `none` empties a slot. */
export class NvAvatar extends HTMLElement {
  static readonly observedAttributes = ['preset', 'size', 'title', 'animate', ...Object.keys(slotAttrs)];

  connectedCallback(): void {
    this.render();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.render();
  }

  /** Plays the animation again. */
  play(): void {
    const svg = this.querySelector('svg');
    if (svg) play(svg);
  }

  private render(): void {
    const parts: AvatarParts = {};
    for (const [attr, slot] of Object.entries(slotAttrs)) {
      const v = this.getAttribute(attr);
      if (v != null) parts[slot] = v === 'none' ? null : v;
    }
    const size = Number(this.getAttribute('size') ?? 380);
    const asked = this.getAttribute('animate');
    const animate: Trigger =
      asked === 'load' || asked === 'hover' || asked === 'click' || asked === 'loop' ? asked : 'none';
    this.classList.toggle('nv-avatar-trigger', animate === 'hover');
    this.replaceChildren(
      avatar(
        {
          preset: this.getAttribute('preset') ?? undefined,
          parts,
          size: Number.isFinite(size) && size > 0 ? size : 380,
          title: this.getAttribute('title') ?? undefined,
          animate,
        },
        this.ownerDocument,
      ),
    );
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('nv-avatar'))
  customElements.define('nv-avatar', NvAvatar);
