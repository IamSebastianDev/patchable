import type { Selection } from '../editor/selection.js';

/** A spot on the front or on the board, in panel pixels. */
export type Point = { readonly x: number; readonly y: number };

/**
 * Where a control or node is. Whoever draws the module knows, as most of it has
 * no place of its own until it is moved.
 */
export type PlaceOf = (item: Selection) => Point;
