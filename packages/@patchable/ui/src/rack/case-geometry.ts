import type { CaseSize } from '@patchable/spec';
import { PANEL_HEIGHT, UTILITY_HEIGHT } from '../layout/panel-size.js';

/** Between one row of panels and the next. */
const GAP = 4;

/** A rail is this high, and lies behind a panel's screw holes: their middles. */
const RAIL = 12;
const HOLE = 8;

/** Binds the rows of a case, and answers how it is laid out, in pixels. */
export const caseGeometry = ({ rows, utility = [] }: Pick<CaseSize, 'rows' | 'utility'>) => {
  const rowHeight = (row: number) => (utility.includes(row) ? UTILITY_HEIGHT : PANEL_HEIGHT);
  /** Where the panels of a row start. */
  const top = (row: number) =>
    Array.from({ length: row }, (_, above) => rowHeight(above) + GAP).reduce(
      (sum, height) => sum + height,
      0,
    );

  return {
    rowHeight,
    top,
    height: top(rows) - GAP,
    /** Where the two rails of a row start, behind the top and the bottom holes. */
    rails: (row: number) => [
      top(row) + HOLE - RAIL / 2,
      top(row) + rowHeight(row) - HOLE - RAIL / 2,
    ],
    /** Which row a height down the case lies in: -1 above it, `rows` below. */
    rowAt: (y: number) => {
      if (y < 0) return -1;

      const found = Array.from({ length: rows }, (_, row) => row).find((row) => y < top(row + 1));
      return found ?? rows;
    },
  };
};
