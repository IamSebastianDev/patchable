import { decalStyle } from '../../decal/decal-style.js';
import type { Point } from '../../layout/point.js';
import type { Resizable } from './is-resizable.js';
import { sizeLimits } from './size-limits.js';

/** The room around a dial or track. */
const MARGIN = 6;
const NARROWEST = 44;

/** The lettering is monospaced: each letter and its spacing, per pixel of height. */
const ADVANCE = 0.7;

type Boxed = {
  readonly point: Point;
  readonly side: number;
  /** As the side, but for a decal that is stretched. */
  readonly height: number;
  /** How many letters, for a label. */
  readonly letters: number;
};

/** The thing itself, and the margin around it. */
const tall =
  (widthFor: (side: number) => number) =>
  ({ point: { x, y }, side }: Boxed) => {
    const top = y - side / 2 - MARGIN;
    const height = side + MARGIN * 2;

    return `left: ${x}px; top: ${top}px; width: ${widthFor(side)}px; height: ${height}px`;
  };

/** A square around the thing, with room to take hold of something small. */
const around =
  (margin: number) =>
  ({ point, side }: Boxed) =>
    decalStyle({ ...point, size: side + margin * 2 });

const aroundLabel = ({ point: { x, y }, side, letters }: Boxed) => {
  const width = Math.max(1, letters) * side * ADVANCE + MARGIN * 2;

  return `left: ${x}px; top: ${y}px; width: ${width}px; height: ${side + MARGIN}px`;
};

const aroundDecal = ({ point, side, height }: Boxed) =>
  decalStyle({ ...point, size: side, height });

const boxes = {
  knob: tall((side) => Math.max(NARROWEST, side + MARGIN * 2)),
  slider: tall(() => NARROWEST),
  led: around(MARGIN),
  label: aroundLabel,
  decal: aroundDecal,
  display: aroundDecal,
  image: around(0),
};

type Options = {
  readonly control: Resizable;
  readonly point: Point;
  readonly size: number | undefined;
  readonly height: number | undefined;
  readonly letters: number;
  /** How large it is where it does not say, if that is not as its kind is. */
  readonly fallback?: number | undefined;
};

export const handleStyle = ({
  control: { kind },
  point,
  size,
  height,
  letters,
  fallback,
}: Options) => {
  const limits = sizeLimits[kind];
  const side = size || fallback || limits.fallback;
  const flat = 'tall' in limits ? limits.tall : side;

  return boxes[kind]({ point, side, height: height || flat, letters });
};
