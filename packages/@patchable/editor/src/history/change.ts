/** One value that was changed, and how to put it back. */
export type Change = {
  /** What changed. A step keeps only the first change of each. */
  readonly target: object;
  readonly reverse: () => void;
};
