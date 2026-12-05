import type { Control } from '@patchable/spec';
import { kirieLabel } from './label.js';

type Jack = {
  readonly id: string;
  readonly text: string;
  readonly x: number;
  readonly y: number;
  readonly dir: 'in' | 'out';
  readonly gate?: boolean;
  /** Where its name stands, where the eye wants it elsewhere than just below. */
  readonly nameY?: number;
  readonly size?: number;
};

/** A jack in the dark ground, and its name under it. */
export const kirieJack = ({
  id,
  text,
  x,
  y,
  dir,
  gate,
  nameY = y + 19,
  size = 8,
}: Jack): Control[] => [
  { kind: 'jack', id, x, y, dir, ...(gate && { gate }) },
  kirieLabel({ id: `${id}_name`, x, y: nameY, text, size, color: 'chalk' }),
];
