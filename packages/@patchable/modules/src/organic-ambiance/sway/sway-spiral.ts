/*
 * One band, coiled and ever wider, its tail running off the panel. Its two edges
 * are the same spiral, the inner one drawn in towards the heart.
 */
const HEART = { x: 78, y: 192 };
const TURNS = 2.35;
const END = 2 * Math.PI * TURNS;
const FIRST = 4.2;
const GROWTH = Math.log(124 / FIRST) / END;
const START = 0.8 * Math.PI - END;
/** How far the tail goes on past the last turn. */
const TAIL = 0.7;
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

const outer = edge(() => 1);
const inner = edge(taper);

export const swaySpiral = {
  heart: HEART,
  band: `M${[...outer, ...inner.toReversed()].join('L')}Z`,
  outer: `M${outer.join('L')}`,
  inner: `M${inner.join('L')}`,
};
