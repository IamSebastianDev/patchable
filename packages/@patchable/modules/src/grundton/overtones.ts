/** The fundamental and its second and third harmonic, each finer than the last. */
const waves = [
  { periods: 1, height: 13, thickness: 3 },
  { periods: 2, height: 8, thickness: 1.5 },
  { periods: 3, height: 5, thickness: 0.75 },
];

/** Where on a panel they swing around, and how finely each period is drawn. */
const MIDDLE = 56;
const STEPS = 24;

const rounded = (value: number) => Number(value.toFixed(1));

/**
 * The outline of one wave as a stroke would fill it, a little past both edges of
 * the panel so that no end shows.
 */
const outline =
  (across: number) =>
  ({ periods, height, thickness }: (typeof waves)[number]) => {
    const turn = (2 * Math.PI * periods) / across;
    const [upper, lower] = [1, -1].map((side) =>
      Array.from({ length: STEPS * periods + 5 }, (_, index) => {
        const x = ((index - 2) * across) / (STEPS * periods);
        const y = MIDDLE - height * Math.sin(turn * x);
        const slope = -height * turn * Math.cos(turn * x);
        const off = ((thickness / 2) * side) / Math.hypot(1, slope);

        return `${rounded(x + slope * off)} ${rounded(y - off)}`;
      }),
    );

    return `M ${[...upper!, ...lower!.toReversed()].join(' L ')} Z`;
  };

/**
 * The mark of Grundton as one path for a panel this wide: a single filled line,
 * so that its lamps can all be behind it.
 */
export const overtones = (across: number) => waves.map(outline(across)).join(' ');
