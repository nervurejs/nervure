/** When the avatar moves: once on load, on hover, on each click, or always (it breathes and blinks). */
export type Trigger = 'none' | 'load' | 'hover' | 'click' | 'loop';

/** A slot of the avatar. Parts of one slot replace each other. */
export type Slot =
  | 'background'
  | 'neck'
  | 'base'
  | 'facialHair'
  | 'mouth'
  | 'eyebrows'
  | 'hair'
  | 'eyes'
  | 'glasses'
  | 'nose'
  | 'ear'
  | 'earRing'
  | 'shirt';

/** One part, as exported from the Figma file. */
export interface PartDef {
  slot: Slot;
  /** Size of the exported drawing (its strokes may go past the part's box). */
  width: number;
  height: number;
  /** Where the exported drawing starts, from the top left corner of the part's box. */
  dx: number;
  dy: number;
  /** Where the part's box sits in the 380 × 380 avatar. */
  x: number;
  y: number;
  /** The SVG content, as exported. */
  body: string;
}

/** A part of a preset, with the colours the Figma file gives it (from → to). */
export interface PresetPart {
  part: string;
  colors?: Record<string, string>;
}

/** The parts of one avatar, by slot. `null` or a missing slot draws nothing there. */
export type AvatarParts = Partial<Record<Slot, string | null>>;

export interface AvatarOptions {
  /** One of the avatars of the Figma file: `example`, `sample-1` to `sample-6`. */
  preset?: string;
  /** Parts to draw, by slot. They replace the parts of the preset. */
  parts?: AvatarParts;
  /** Size in pixels of the square. Default 380, the size of the drawing. */
  size?: number;
  /** Colours to swap, written as in the drawing: `{ '#AC6651': '#F9C9B6' }` changes the skin. */
  colors?: Record<string, string>;
  /** Accessible name. Without it the avatar is decorative (`aria-hidden`). */
  title?: string;
  /**
   * Animation. `load`: the parts come in one after the other, then the avatar says hello (it bounces, lifts its
   * eyebrows, blinks). `hover` and `click`: it says hello. `loop`: it comes in, then breathes and blinks. Default `none`.
   */
  animate?: Trigger;
  /** With `avatarSvg()`: puts the animation stylesheet inside the SVG, for a file or an `<img>`. */
  css?: boolean;
}
