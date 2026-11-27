import { combined, derived, type Grain } from '@grainular/grains';
import type { Cable } from '@patchable/spec';
import type { LocateJack } from '../jack/locate-jacks.js';
import type { Point } from '../layout/point.js';
import type { Patching } from './create-patching.js';

type Options = {
  readonly cables: Grain<readonly Cable[]>;
  /** Cables are drawn again when these change, as the jacks have moved. */
  readonly modules: Grain;
  readonly drag: Patching['drag'];
  readonly locate: LocateJack;
};

/** A hanging cable between two points. Both ends droop, further the longer it is. */
const hang = (a: Point, b: Point) => {
  const sag = 30 + Math.abs(b.x - a.x) * 0.3;

  return `M ${a.x} ${a.y} C ${a.x} ${a.y + sag}, ${b.x} ${b.y + sag}, ${b.x} ${b.y}`;
};

/**
 * Everything there is to draw, as SVG paths: the patched cables, and the one in
 * the hand, which is empty while there is none.
 */
export const createCableShapes = ({ cables, modules, drag, locate }: Options) => ({
  patched: derived(combined([cables, modules]), ([current]) =>
    current.map(({ from, to }) => hang(locate(from), locate(to))),
  ),

  held: derived(drag, (current) => {
    if (!current) return '';

    // Over a fitting jack the loose end snaps to it.
    const { anchor, over, pointer } = current;
    return hang(locate(anchor), over ? locate(over) : pointer);
  }),
});
