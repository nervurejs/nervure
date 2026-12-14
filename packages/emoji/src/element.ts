import { emoji } from './index.ts';
import type { EmojiStyle, SkinTone } from './types.ts';

/** `<nv-emoji name="thumbs-up" emoji-style="flat" tone="medium" size="24">`, or `name="👍🏽"`. */
export class NvEmoji extends HTMLElement {
  static readonly observedAttributes = ['name', 'emoji-style', 'tone', 'size', 'base'];

  connectedCallback(): void {
    this.render();
  }

  attributeChangedCallback(): void {
    if (this.isConnected) this.render();
  }

  private render(): void {
    const name = this.getAttribute('name');
    if (!name) return;
    const size = Number(this.getAttribute('size') ?? 32);
    try {
      this.replaceChildren(
        emoji(
          name,
          {
            style: (this.getAttribute('emoji-style') ?? undefined) as EmojiStyle | undefined,
            tone: (this.getAttribute('tone') ?? undefined) as SkinTone | undefined,
            base: this.getAttribute('base') ?? undefined,
            size: Number.isFinite(size) && size > 0 ? size : 32,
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
