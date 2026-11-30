/*
 * A tree in leaf, grown from a few limbs: each puts out twigs left and right as it
 * goes, and each twig carries leaves. Everything grows from something, so the
 * whole is one shape, and there is no chance in it, so it is always the same tree.
 */

type Point = { readonly x: number; readonly y: number };

/** A bent, tapering piece of wood: from, bending towards, to, and its two widths. */
type Limb = {
  readonly from: Point;
  readonly bend: Point;
  readonly to: Point;
  readonly thick: number;
  readonly thin: number;
};

const point = (x: number, y: number) => ({ x, y });

const write = ({ x, y }: Point) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** A step from a point, a way and a distance. */
const off = ({ x, y }: Point, angle: number, far: number) =>
  point(x + Math.cos(angle) * far, y + Math.sin(angle) * far);

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

const between = (a: Point, b: Point, t: number) => point(mix(a.x, b.x, t), mix(a.y, b.y, t));

/** Where along a limb, and which way it heads there. */
const along = ({ from, bend, to }: Limb, t: number) => {
  const near = between(from, bend, t);
  const far = between(bend, to, t);

  return { at: between(near, far, t), heading: Math.atan2(far.y - near.y, far.x - near.x) };
};

/* The jacks stand under the crown, and the tempo knob over it: nothing grows there. */
const jacks = [point(24, 276), point(64, 326), point(176, 326), point(216, 276)];
const clear = ({ x, y }: Point) =>
  x > 5 &&
  x < 235 &&
  y > 190 &&
  jacks.every((jack) => Math.abs(x - jack.x) > 20 || y < jack.y - 18 || y > jack.y + 32);

/* The five limbs, from the lowest on the left round to the lowest on the right. */
const limbs: readonly Limb[] = [
  { from: point(117, 312), bend: point(98, 262), to: point(30, 240), thick: 8, thin: 1 },
  { from: point(118, 304), bend: point(108, 240), to: point(54, 206), thick: 8, thin: 1 },
  { from: point(120, 304), bend: point(110, 248), to: point(126, 198), thick: 9, thin: 1 },
  { from: point(122, 304), bend: point(134, 242), to: point(188, 204), thick: 8, thin: 1 },
  { from: point(123, 312), bend: point(144, 264), to: point(210, 236), thick: 8, thin: 1 },
];

/** Where along a limb its twigs leave it. */
const forks = [0.3, 0.44, 0.58, 0.72, 0.86];

/** The twigs of a limb: to one side and the other in turn, shorter towards its end. */
const twigsOf = (limb: Limb, which: number): readonly Limb[] =>
  forks.map((t, index) => {
    const { at, heading } = along(limb, t);
    const side = (which + index) % 2 ? 1 : -1;
    const long = 36 - index * 5;
    const out = heading + side * 0.85;
    // Each turns back towards the way up as it goes.
    const end = off(off(at, out, long * 0.75), mix(out, -Math.PI / 2, 0.6), long * 0.35);

    return { from: at, bend: off(at, out, long * 0.6), to: end, thick: 3, thin: 0.6 };
  });

/* A twig that would end where nothing is to grow is left off. */
const twigs = limbs.flatMap(twigsOf).filter(({ to }) => clear(to));

/** The wood of a limb: up one side of it and back down the other. */
const wood = (limb: Limb) => {
  const sides = [1, -1].map((side) =>
    Array.from({ length: 9 }, (_, index) => {
      const t = index / 8;
      const { at, heading } = along(limb, t);

      return off(at, heading + (side * Math.PI) / 2, mix(limb.thick, limb.thin, t) / 2);
    }),
  );

  return `M ${[...sides[0]!, ...sides[1]!.toReversed()].map(write).join(' L ')} Z`;
};

/** A pointed leaf from its stalk, heading a way. */
type Leaf = { readonly stalk: Point; readonly heading: number; readonly long: number };

const middle = ({ stalk, heading, long }: Leaf) => off(stalk, heading, long / 2);

const blade = (leaf: Leaf) => {
  const { stalk, heading, long } = leaf;
  const tip = off(stalk, heading, long);
  const [one, other] = [1, -1].map((side) =>
    off(middle(leaf), heading + (side * Math.PI) / 2, long * 0.42),
  );

  return `M ${write(stalk)} Q ${write(one!)} ${write(tip)} Q ${write(other!)} ${write(stalk)} Z`;
};

/** One leaf at the end of a piece of wood, and one to each side on the way there. */
const leavesOf = (limb: Limb, which: number): readonly Leaf[] =>
  [
    { t: 1, turn: 0 },
    { t: 0.72, turn: 0.95 },
    { t: 0.55, turn: -0.95 },
    { t: 0.9, turn: -0.9 },
    { t: 0.38, turn: 1.1 },
  ].map(({ t, turn }, index) => {
    const { at, heading } = along(limb, t);

    return { stalk: at, heading: heading + turn, long: 11 + ((which + index) % 3) };
  });

/* Leaves that would cover one already there, or what is not to be covered, fall. */
const leaves = [...limbs, ...twigs].flatMap(leavesOf).reduce<readonly Leaf[]>((grown, leaf) => {
  const centre = middle(leaf);
  const room = grown.every((other) => {
    const { x, y } = middle(other);

    return Math.hypot(centre.x - x, centre.y - y) > 7;
  });

  return room && clear(centre) ? grown.concat(leaf) : grown;
}, []);

/* The trunk runs off the panel's bottom edge, at 380, spreading as it gets there. */
const trunk: Limb = {
  from: point(120, 381),
  bend: point(117, 340),
  to: point(120, 298),
  thick: 19,
  thin: 12,
};
// Wound the way the wood is, or the two would cancel where they overlap.
const roots = 'M 145 381 Q 128 377 128 350 L 112 350 Q 112 377 96 381 Z';

const blades = leaves.map(blade).join(' ');

export const tree = {
  /** All of it, to be filled. */
  shape: [roots, ...[trunk, ...limbs, ...twigs].map(wood), blades].join(' '),
  /** The leaves alone, to be outlined. */
  leaves: blades,
  /** A line up the heart of the trunk and each limb. */
  grain: [trunk, ...limbs]
    .map(({ from, bend, to }) => `M ${write(from)} Q ${write(bend)} ${write(to)}`)
    .join(' '),
};
