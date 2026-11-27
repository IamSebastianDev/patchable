import type { Plug } from '../patch/rack-patch.js';

export const isSamePlug = (a: Plug, b: Plug) => a.module === b.module && a.jack === b.jack;
