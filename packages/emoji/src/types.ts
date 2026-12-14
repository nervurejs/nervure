/** The vector styles of Fluent Emoji. (3D exists only as PNG and is not in this package.) */
export type EmojiStyle = 'color' | 'flat' | 'high-contrast';

/** Skin tones, for the emoji that have them. High contrast has none. */
export type SkinTone = 'default' | 'light' | 'medium-light' | 'medium' | 'medium-dark' | 'dark';

export interface Emoji {
  /** File name: `thumbs-up`. */
  slug: string;
  glyph: string;
  /** Code points, as in the file of Microsoft: `1f44d`. */
  unicode: string;
  group: string;
  keywords: string[];
  /** Has skin tones (in the color and flat styles). */
  tones: boolean;
}

export interface EmojiOptions {
  style?: EmojiStyle;
  tone?: SkinTone;
  /** Where the package (its svg/ folder) is served. Default: jsDelivr, at the version of the package. */
  base?: string;
  /** Size in pixels. Default 32. */
  size?: number;
}
