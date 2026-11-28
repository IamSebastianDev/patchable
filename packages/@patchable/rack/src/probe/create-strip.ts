/** How many columns a strip has, and how long it takes to cross it. */
const COLUMNS = 128;
const SECONDS = 4;

type Column = readonly [low: number, high: number];

const widen = ([low, high]: Column, sample: number): Column => [
  Math.min(low, sample),
  Math.max(high, sample),
];

/**
 * The last few seconds of a signal, as the lowest and highest of each column, so
 * that a pulse shorter than a column still shows. Feed it what is new; it gives
 * back the columns there are, oldest first.
 */
export const createStrip = (sampleRate: number) => {
  const width = Math.round((sampleRate * SECONDS) / COLUMNS);
  const empty: Column = [Infinity, -Infinity];
  let done: readonly Column[] = [];
  let open = empty;
  let filled = 0;

  return (fresh: Float32Array) => {
    fresh.forEach((sample) => {
      open = widen(open, sample);
      filled += 1;
      if (filled < width) return;

      done = [...done, open].slice(1 - COLUMNS);
      open = empty;
      filled = 0;
    });

    return { points: COLUMNS, columns: filled ? [...done, open] : done };
  };
};
