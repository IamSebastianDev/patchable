import { decalStyle } from '../../decal/decal-style.js';
import type { Point } from '../../layout/point.js';
import type { Resizable } from './is-resizable.js';
import { sizeLimits } from './size-limits.js';

/** The room a knob's name and value take below it, and the margin around. */
const LETTERING = 40;
const MARGIN = 6;
const NARROWEST = 56;

type Boxed = { readonly point: Point; readonly side: number };

/** A knob's box starts just above its dial and takes in the lettering below. */
const aroundKnob = ({ point: { x, y }, side }: Boxed) => {
  const width = Math.max(NARROWEST, side + MARGIN * 2);
  const top = y - side / 2 - MARGIN;

  return `left: ${x}px; top: ${top}px; width: ${width}px; height: ${side + LETTERING}px`;
};

/** A slider's box is as long as its track, and as wide as its lettering. */
const aroundSlider = ({ point: { x, y }, side }: Boxed) => {
  const top = y - side / 2 - MARGIN;

  return `left: ${x}px; top: ${top}px; width: ${NARROWEST}px; height: ${side + LETTERING}px`;
};

/** What is printed is boxed exactly. */
const aroundPrint = ({ point, side }: Boxed) => decalStyle({ ...point, size: side });

const boxes = {
  knob: aroundKnob,
  slider: aroundSlider,
  led: aroundKnob,
  decal: aroundPrint,
  image: aroundPrint,
};

export const handleStyle = ({ kind }: Resizable, point: Point, size: number | undefined) =>
  boxes[kind]({ point, side: size || sizeLimits[kind].fallback });
