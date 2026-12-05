/*
 * One band, coiled and ever wider, its tail running off the panel. Its two edges
 * are the same spiral, the inner one drawn in towards the heart.
 */
const HEART = { x: 93, y: 207 };
const TURNS = 2.35;
const END = 2 * Math.PI * TURNS;
const FIRST = 4.2;
const GROWTH = Math.log(128 / FIRST) / END;
const START = 0.8 * Math.PI - END;
/** How far the tail goes on past the last turn. */
const TAIL = 0.78;
const STEPS = 140;

const taper = (angle: number) => 1 - 0.37 * Math.min(1, 0.35 + angle / 5);

const edge = (draw: (angle: number) => number) =>
  Array.from({ length: STEPS + 1 }, (_, index) => {
    const angle = ((END + TAIL) * index) / STEPS;
    const radius = FIRST * Math.exp(GROWTH * angle) * draw(angle);
    const x = HEART.x + radius * Math.cos(angle + START);
    const y = HEART.y + radius * Math.sin(angle + START);

    return `${x.toFixed(1)} ${y.toFixed(1)}`;
  });

/** The middle of the band, so far along its last turns: 0 out in the tail, 1 in near the heart. */
const along = (share: number) => {
  const angle = END - 0.3 - share * 2.6 * Math.PI;
  const radius = FIRST * Math.exp(GROWTH * angle) * ((1 + taper(angle)) / 2);

  return {
    x: Math.round(HEART.x + radius * Math.cos(angle + START)),
    y: Math.round(HEART.y + radius * Math.sin(angle + START)),
  };
};

const outer = edge(() => 1);
const inner = edge(taper);

export const swaySpiral = {
  heart: HEART,
  along,
  band: `M${[...outer, ...inner.toReversed()].join('L')}Z`,
  outer: `M${outer.join('L')}`,
  inner: `M${inner.join('L')}`,
};
