import type { Point } from '../layout/point.js';

/** A header and the room around it. */
const PITCH = { x: 36, y: 24 };
/** Kept clear above and below the headers, on a board high enough to spare it. */
const CLEAR = 60;
/** How far from the bottom of its board a module takes its power. */
const INLET = 56;

type Board = {
  readonly width: number;
  readonly height: number;
  readonly headers: number;
};

/** Where a module takes its power, on the back of its panel. */
export const inletPlace = (width: number, height: number): Point => ({
  x: width / 2,
  y: height - Math.min(INLET, height / 3),
});

/**
 * Where each header of a supply is on its back: in as many columns as fit, row by
 * row, closer together when there are more than there is height for.
 */
export const headerPlaces = ({ width, height, headers }: Board): readonly Point[] => {
  const clear = Math.min(CLEAR, height / 5);
  const columns = Math.max(1, Math.floor(width / PITCH.x));
  const rows = Math.ceil(headers / columns);
  const pitch = Math.min(PITCH.y, (height - 2 * clear) / Math.max(1, rows - 1));
  const margin = (width - (columns - 1) * PITCH.x) / 2;

  return Array.from({ length: headers }, (_, header) => ({
    x: margin + (header % columns) * PITCH.x,
    y: clear + Math.floor(header / columns) * pitch,
  }));
};
