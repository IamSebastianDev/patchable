import { PANEL_HEIGHT } from '../layout/panel-size.js';

/** Between one row of panels and the next. */
const GAP = 4;
const PITCH = PANEL_HEIGHT + GAP;

/** A rail is this high, and lies behind a panel's screw holes: their middles. */
const RAIL = 12;
const HOLE = 8;

/** How a case is laid out, in pixels. */
export const caseGeometry = {
  /** From one row to the next. */
  pitch: PITCH,
  /** Where the panels of a row start. */
  top: (row: number) => row * PITCH,
  height: (rows: number) => rows * PITCH - GAP,
  /** Where the two rails of a row start, behind the top and the bottom holes. */
  rails: (row: number) => [
    row * PITCH + HOLE - RAIL / 2,
    row * PITCH + PANEL_HEIGHT - HOLE - RAIL / 2,
  ],
};
