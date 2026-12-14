import * as avatars from './index.ts';
import { originalSvg, originals } from './originals.ts';
import './element.ts';

(globalThis as unknown as { nervureAvatars: unknown }).nervureAvatars = { ...avatars, originalSvg, originals };
