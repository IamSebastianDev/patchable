import type { Grain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';

type Options = {
  readonly limit: Grain<number>;
  readonly clamp: (value: number, limit: number) => number;
};

/** Stops a thumb before binding reads it, keeping both thumbs on the same native scale. */
export const rangeLimit = ({ limit, clamp }: Options) =>
  createDirective<HTMLInputElement>((input) => {
    const constrain = () => {
      input.valueAsNumber = clamp(input.valueAsNumber, limit());
    };
    input.addEventListener('input', constrain, { capture: true });
    return () => input.removeEventListener('input', constrain, { capture: true });
  });
