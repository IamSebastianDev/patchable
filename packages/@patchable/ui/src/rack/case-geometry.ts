import { PANEL_HEIGHT } from '../layout/panel-size.js';

/** The strip of metal above and below a row, and the space between rows. */
const RAIL = 12;
const GAP = 10;
const PITCH = PANEL_HEIGHT + 2 * RAIL + GAP;

/** How a case is laid out, in pixels. */
export const caseGeometry = {
  rail: RAIL,
  /** From one row to the next. */
  pitch: PITCH,
  /** Where the panels of a row start. */
  top: (row: number) => RAIL + row * PITCH,
  height: (rows: number) => rows * PITCH - GAP,
};
