/** How big a rack's case is: rows, each so many width units (HP) wide. */
export type CaseSize = {
  readonly hp: number;
  readonly rows: number;
  /** Which rows are utility rows, for 1U modules; the others take full ones. */
  readonly utility?: readonly number[] | undefined;
};

/** A module's place in the case: which row, and how many HP from its left. */
export type Place = {
  readonly row: number;
  readonly x: number;
};

export const DEFAULT_CASE: CaseSize = { hp: 84, rows: 2 };

/** The width of a module that does not name one. */
export const DEFAULT_HP = 6;
