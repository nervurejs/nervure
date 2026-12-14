import * as emoji from './index.ts';
import './element.ts';

(globalThis as unknown as { nervureEmoji: typeof emoji }).nervureEmoji = emoji;
