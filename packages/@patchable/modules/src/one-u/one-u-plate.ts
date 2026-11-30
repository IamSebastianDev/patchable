import type { Control } from '@patchable/spec';

type Plate = {
  /** The middle of the plate across the panel, and how wide it is. */
  readonly x: number;
  readonly width: number;
};

/** The shaded plate the outputs and their names sit on, the one thing printed. */
export const oneUPlate = ({ x, width }: Plate): Control => ({
  kind: 'decal',
  id: 'plate',
  shape: 'square',
  x,
  y: 90,
  size: width,
  height: 48,
  rounding: 27,
  color: 'pewter',
  blend: 'multiply',
});
