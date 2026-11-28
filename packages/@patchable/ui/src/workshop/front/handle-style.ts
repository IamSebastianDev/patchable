import { decalStyle } from '../../decal/decal-style.js';
import type { Point } from '../../layout/point.js';
import type { Resizable } from './is-resizable.js';
import { sizeLimits } from './size-limits.js';

/** The room the value takes below a dial or track, and the margin around. */
const READOUT = 20;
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

/** From just above the thing down past its value. */
const withReadout =
  (widthFor: (side: number) => number) =>
  ({ point: { x, y }, side }: Boxed) => {
    const top = y - side / 2 - MARGIN;
    const height = side + MARGIN + READOUT;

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
  knob: withReadout((side) => Math.max(NARROWEST, side + MARGIN * 2)),
  slider: withReadout(() => NARROWEST),
  led: around(MARGIN),
  label: aroundLabel,
  decal: aroundDecal,
  image: around(0),
};

type Options = {
  readonly control: Resizable;
  readonly point: Point;
  readonly size: number | undefined;
  readonly height: number | undefined;
  readonly letters: number;
};

export const handleStyle = ({ control: { kind }, point, size, height, letters }: Options) => {
  const side = size || sizeLimits[kind].fallback;

  return boxes[kind]({ point, side, height: height || side, letters });
};
