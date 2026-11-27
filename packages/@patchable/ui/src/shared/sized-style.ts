import { combined, derived, type Grain } from '@grainular/grains';

type Sized = {
  /** Where it sits. */
  readonly style: Grain<string>;
  readonly size: Grain<number | undefined>;
  /** The custom property its drawing is proportioned by. */
  readonly property: `--${string}`;
  readonly fallback: number;
};

/** A place, plus how large to draw what is there. An emptied field means unset. */
export const sizedStyle = ({ style, size, property, fallback }: Sized) =>
  derived(combined([style, size]), ([at, chosen]) => `${at}; ${property}: ${chosen || fallback}px`);
