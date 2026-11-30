/** Where the band runs: across the panel, its middle at the left and right edge, and how wide it is. */
const ACROSS = 270;
const FROM = 300;
const TO = 180;
const WIDE = 70;
const COLUMNS = 20;
const ROWS = 3;

const rounded = (value: number) => Number(value.toFixed(1));

/** The same scatter every time, between -0.5 and 0.5. */
const scatter = (at: number) => ((Math.sin(at * 12.9898) * 43758.5453) % 1) / 2;

// Points of a skewed grid along the band, shaken off their places.
const points = Array.from({ length: ROWS + 1 }, (_, row) =>
  Array.from({ length: COLUMNS + 1 }, (__, column) => {
    const along = column / COLUMNS;
    const middle = FROM + (TO - FROM) * along - 22 * Math.sin(2 * Math.PI * along);

    return [
      rounded(along * ACROSS + scatter(row * 31 + column) * 12),
      rounded(middle + (row / ROWS - 0.5) * WIDE + scatter(row * 17 + column * 7) * 20),
    ] as const;
  }),
);

type Point = (typeof points)[number][number];

const join = (a: Point, b: Point) => `M ${a.join(' ')} L ${b.join(' ')}`;

/** A band of triangles that sweeps up across the panel, as one path. */
export const net = points
  .flatMap((line, row) =>
    line.flatMap((point, column) => {
      const right = line[column + 1];
      const below = points[row + 1]?.[column];
      const across = points[row + 1]?.[column + 1];

      return [
        ...(right ? [join(point, right)] : []),
        ...(below ? [join(point, below)] : []),
        ...(across ? [(row + column) % 2 ? join(point, across) : join(right!, below!)] : []),
      ];
    }),
  )
  .join(' ');
