import type { Grain } from '@grainular/grains';
import type { Color } from '@patchable/spec';

export type MenuItem = {
  readonly label: string;
  readonly run: () => void;
  /** The keys that do the same, to be learnt from here. */
  readonly keys?: string;
  /** It takes something away. */
  readonly danger?: boolean;
  readonly disabled?: boolean;
};

/** A menu at a point of the screen, its items in groups that belong together. */
export type RackMenu = {
  readonly x: number;
  readonly y: number;
  readonly pointerId?: number | undefined;
  readonly title: string;
  readonly groups: readonly (readonly MenuItem[])[];
  /** Offered for a cable. */
  readonly swatches?: { readonly value: Grain<Color>; readonly onPick: (color: Color) => void };
};
