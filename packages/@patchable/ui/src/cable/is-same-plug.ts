import type { Plug } from './cable.js';

export const isSamePlug = (a: Plug, b: Plug) => a.module === b.module && a.jack === b.jack;
