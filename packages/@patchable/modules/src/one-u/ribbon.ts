/** Where the ribbon swings around, halfway down a 1U panel, and how thick it is. */
const MIDDLE = 58.5;
const THICKNESS = 20;
/** As high as it swings on a wide panel; a narrow one is given a gentler swing. */
const HEIGHT = 21;
const STEEPEST = 0.13;
const STEPS = 48;

const rounded = (value: number) => Number(value.toFixed(1));

/**
 * The mark of the 1U line as one filled path: a band that makes one wave across a
 * panel this wide. It meets each edge at the same height, so that it carries on
 * into the panel beside it.
 */
export const ribbon = (across: number) => {
  const height = Math.min(HEIGHT, across * STEEPEST);
  const [upper, lower] = [-1, 1].map((side) =>
    Array.from({ length: STEPS + 1 }, (_, index) => {
      const x = (index * across) / STEPS;
      const y = MIDDLE - height * Math.sin((2 * Math.PI * index) / STEPS);

      return `${rounded(x)} ${rounded(y + (side * THICKNESS) / 2)}`;
    }),
  );

  return `M ${[...upper!, ...lower!.toReversed()].join(' L ')} Z`;
};
