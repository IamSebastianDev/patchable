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
  /** Places to mark across it, each a share of the way from 0 to 1. */
  readonly marks?: readonly number[] | undefined;
};

/** Levels side by side, as a meter or a spectrum has them. */
export type BarsView = {
  readonly kind: 'bars';
  /** Each from 0, empty, to 1, full. */
  readonly values: Float32Array;
};

/** One thing to pick on a screen, and what there is to pick it from. */
export type MenuItem = {
  readonly id: string;
  readonly label: string;
  readonly value: string;
  readonly options: readonly { readonly value: string; readonly label: string }[];
  /** Where a file may be offered to pick instead: the kinds of file, as `accept` has them. */
  readonly accept?: string | undefined;
  /** What there is a place to look after, where there is one: `sounds`. */
  readonly manage?: string | undefined;
};

/**
 * Choices for whoever looks to make. What is picked goes back to the node that
 * offers them, and is kept with the patch.
 */
export type MenuView = {
  readonly kind: 'menu';
  readonly items: readonly MenuItem[];
};

/**
 * What a display can be given to show. Whatever is wired to one says what by
 * `kind`, and the display draws it by that: something new to show is a new kind
 * here and a way to draw it, and no new part.
 */
export type View = TextView | TracesView | BarsView | MenuView;
