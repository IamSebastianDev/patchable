import type { DecalShape } from '@patchable/spec';
import { decalPaths } from './decal-paths.js';
import { decalRectangles } from './decal-rectangles.js';

type Corner = { readonly x: number; readonly y: number };

/** A rectangle around the origin. Without a corner on one axis, it is sharp there. */
const rounded = (halfWidth: number, halfHeight: number, { x, y }: Corner) => {
  const [left, right, top, bottom] = [-halfWidth, halfWidth, -halfHeight, halfHeight];
  const arc = (toX: number, toY: number) => `A${x} ${y} 0 0 1 ${toX} ${toY}`;

  return [
    `M${left + x} ${top}H${right - x}${arc(right, top + y)}`,
    `V${bottom - y}${arc(right - x, bottom)}`,
    `H${left + x}${arc(left, bottom - y)}`,
    `V${top + y}${arc(left + x, top)}Z`,
  ].join('');
};

type Options = {
  readonly shape: DecalShape;
  /** The size of its box in panel pixels. */
  readonly width: number;
  readonly height: number;
  readonly rounding: number | undefined;
};

/**
 * The outline of a decal. The square of 100 is stretched to the box, so a corner
 * that is to stay circular is drawn squeezed by as much the other way.
 */
export const decalPath = ({ shape, width, height, rounding }: Options) => {
  const rectangle = decalRectangles[shape];
  if (!rectangle || !rounding) return decalPaths[shape];

  const { half, edge } = rectangle;
  // In panel pixels, up to half the shorter side of what is visible.
  const radius = (rounding / 100) * Math.min(width / 2, (height * half) / 100);
  const corner = { x: (radius * 100) / width, y: (radius * 100) / height };
  const outline = rounded(50, half, corner);
  if (!edge) return outline;

  // The hole follows the outside, until the edge is thicker than the corner.
  const inner = { x: Math.max(0, corner.x - edge), y: Math.max(0, corner.y - edge) };

  return outline + rounded(50 - edge, half - edge, inner);
};
