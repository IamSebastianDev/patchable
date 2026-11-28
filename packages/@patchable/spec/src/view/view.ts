/** A line of text, such as the option a switch stands on. */
export type TextView = {
  readonly kind: 'text';
  readonly text: string;
};

/** One look of a scope: a sweep, or as far as one has got. */
export type TracesView = {
  readonly kind: 'traces';
  /** How many columns a whole sweep has. */
  readonly points: number;
  /** How many of them are there yet. */
  readonly filled: number;
  /** The lowest and highest of each column in turn, for a channel that is patched. */
  readonly a: Float32Array | undefined;
  readonly b: Float32Array | undefined;
};

/** Levels side by side, as a meter or a spectrum has them. */
export type BarsView = {
  readonly kind: 'bars';
  /** Each from 0, empty, to 1, full. */
  readonly values: Float32Array;
};

/**
 * What a display can be given to show. Whatever is wired to one says what by
 * `kind`, and the display draws it by that: something new to show is a new kind
 * here and a way to draw it, and no new part.
 */
export type View = TextView | TracesView | BarsView;
