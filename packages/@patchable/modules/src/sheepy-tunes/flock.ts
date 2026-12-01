import { sheep } from './sheep.js';

/** The oscillator's heads, where there is room between the hardware. */
export const flock = [
  sheep({ id: 'sheep1', x: 11, y: 29, size: 0.75, turn: -18, face: 'asleep' }),
  sheep({ id: 'sheep2', x: 109, y: 28, size: 0.7, turn: 24, face: 'dead' }),
  sheep({ id: 'sheep3', x: 51, y: 137, size: 0.9, turn: -10, face: 'cyclops' }),
  sheep({ id: 'sheep4', x: 108, y: 141, size: 0.8, turn: 16, face: 'dizzy', cheeky: true }),
  sheep({ id: 'sheep5', x: 11, y: 212, size: 0.6, turn: 90, face: 'wink' }),
  sheep({ id: 'sheep6', x: 17, y: 259, size: 1, turn: 12, face: 'three' }),
  sheep({ id: 'sheep7', x: 60, y: 258, size: 0.85, turn: 180, face: 'asleep' }),
  sheep({ id: 'sheep8', x: 101, y: 257, size: 1.05, turn: -14, face: 'stare', cheeky: true }),
];
