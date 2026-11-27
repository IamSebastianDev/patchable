import { PANEL_HEIGHT } from '../layout/panel-size.js';
import type { Point } from '../layout/point.js';

/** A header and the room around it. */
const PITCH = { x: 36, y: 24 };
const SOCKETS = { top: 60, bottom: PANEL_HEIGHT - 60 };
/** How far from the bottom of its board a module takes its power. */
const INLET = 56;

type Board = {
  readonly width: number;
  readonly headers: number;
};

/** Where a module takes its power, on the back of its panel. */
export const inletPlace = (width: number): Point => ({ x: width / 2, y: PANEL_HEIGHT - INLET });

/**
 * Where each header of a supply is on its back: in as many columns as fit, row by
 * row, closer together when there are more than there is height for.
 */
export const headerPlaces = ({ width, headers }: Board): readonly Point[] => {
  const columns = Math.max(1, Math.floor(width / PITCH.x));
  const rows = Math.ceil(headers / columns);
  const pitch = Math.min(PITCH.y, (SOCKETS.bottom - SOCKETS.top) / Math.max(1, rows - 1));
  const margin = (width - (columns - 1) * PITCH.x) / 2;

  return Array.from({ length: headers }, (_, header) => ({
    x: margin + (header % columns) * PITCH.x,
    y: SOCKETS.top + Math.floor(header / columns) * pitch,
  }));
};
