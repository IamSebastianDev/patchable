import type { Grain } from '@grainular/grains';

/** What a button shows and what is done to it. */
export type ButtonHandling = {
  readonly down: Grain<boolean>;
  readonly onDown: () => void;
  readonly onUp: () => void;
};
