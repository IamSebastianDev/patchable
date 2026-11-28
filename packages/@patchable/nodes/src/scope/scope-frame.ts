/** One look of a scope: a sweep, or as far as one has got. */
export type ScopeFrame = {
  /** How many columns a whole sweep has. */
  readonly points: number;
  /** How many of them are there yet. */
  readonly filled: number;
  /** The lowest and highest of each column in turn, for a channel that is patched. */
  readonly a: Float32Array | undefined;
  readonly b: Float32Array | undefined;
};
