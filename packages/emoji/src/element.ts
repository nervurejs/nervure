import { emoji } from './index.ts';
import { play } from './animate.ts';
import type { EmojiMotion, EmojiStyle, EmojiTrigger, SkinTone } from './types.ts';

/** `<nv-emoji name="thumbs-up" emoji-style="flat" tone="medium" size="24" animate="hover">`, or `name="👍🏽"`. */
export class NvEmoji extends HTMLElement {
  static readonly observedAttributes = ['name', 'emoji-style', 'tone', 'size', 'base', 'animate', 'motion'];

  connectedCallback(): void {
    this.render();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.render();
  }

  /** Plays the animation again. */
  play(): void {
    const img = this.querySelector('img');
    if (img) play(img);
  }

  private render(): void {
    const name = this.getAttribute('name');
    if (!name) return;
    const size = Number(this.getAttribute('size') ?? 32);
    const asked = this.getAttribute('animate');
    const animate: EmojiTrigger =
      asked === 'load' || asked === 'hover' || asked === 'click' || asked === 'loop' ? asked : 'none';
    this.classList.toggle('nv-emoji-trigger', animate === 'hover');
    try {
      this.replaceChildren(
        emoji(
          name,
          {
            style: (this.getAttribute('emoji-style') ?? undefined) as EmojiStyle | undefined,
            tone: (this.getAttribute('tone') ?? undefined) as SkinTone | undefined,
            base: this.getAttribute('base') ?? undefined,
            size: Number.isFinite(size) && size > 0 ? size : 32,
            animate,
            motion: (this.getAttribute('motion') ?? undefined) as EmojiMotion | undefined,
          },
          this.ownerDocument,
        ),
      );
    } catch {
      this.replaceChildren(name);
    }
  }
}

if (typeof customElements !== 'undefined' && !customElements.get('nv-emoji'))
  customElements.define('nv-emoji', NvEmoji);
