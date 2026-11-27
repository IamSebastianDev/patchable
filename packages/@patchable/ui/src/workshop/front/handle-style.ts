import { decalStyle } from '../../decal/decal-style.js';
import type { Point } from '../../layout/point.js';
import type { Resizable } from './is-resizable.js';
import { sizeLimits } from './size-limits.js';

/** The room a knob's name and value take below it, and the margin around. */
const LETTERING = 40;
const MARGIN = 6;
const NARROWEST = 56;

type Boxed = { readonly point: Point; readonly side: number };

/**
 * The box of something with lettering below it: from just above the thing down
 * past its name and value.
 */
const lettered =
  (widthFor: (side: number) => number) =>
  ({ point: { x, y }, side }: Boxed) => {
    const top = y - side / 2 - MARGIN;

    return `left: ${x}px; top: ${top}px; width: ${widthFor(side)}px; height: ${side + LETTERING}px`;
  };

/** A dial can be wider than its lettering; a slider's track never is. */
const aroundDial = lettered((side) => Math.max(NARROWEST, side + MARGIN * 2));
const aroundSlider = lettered(() => NARROWEST);

/** What is printed is boxed exactly. */
const aroundPrint = ({ point, side }: Boxed) => decalStyle({ ...point, size: side });

const boxes = {
  knob: aroundDial,
  slider: aroundSlider,
  led: aroundDial,
  decal: aroundPrint,
  image: aroundPrint,
};

export const handleStyle = ({ kind }: Resizable, point: Point, size: number | undefined) =>
  boxes[kind]({ point, side: size || sizeLimits[kind].fallback });
