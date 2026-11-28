/** How wide and high the drawing is, in its own units. */
export const SCREEN = { width: 256, height: 100 };

/** Levels of 1 and -1 stop a little short of the edges. */
const REACH = 48;

type Options = {
  readonly samples: Float32Array;
  readonly points: number;
  readonly filled: number;
};

/**
 * One line through the lows and highs of every column, in turn: thin where a
 * wave is slow, and a band where it is faster than the columns.
 */
export const screenPath = ({ samples, points, filled }: Options) => {
  const across = SCREEN.width / points;
  const down = (level: number) =>
    (SCREEN.height / 2 - Math.max(-1, Math.min(1, level)) * REACH).toFixed(1);

  return Array.from({ length: filled }, (_, column) => {
    const x = ((column + 0.5) * across).toFixed(1);

    return `${x} ${down(samples[column * 2]!)} ${x} ${down(samples[column * 2 + 1]!)}`;
  })
    .join(' L')
    .replace(/^/, filled ? 'M' : '');
};
