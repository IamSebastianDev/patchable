import { combined, type Grain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';

type Options = {
  readonly chosen: Grain<number>;
  /** What the options are drawn from: new ones have to be stood on again. */
  readonly names: Grain<string[]>;
  readonly select: (index: number) => void;
};

/** Keeps a select standing on the chosen option, and chooses what is picked. */
export const chosenOption = ({ chosen, names, select }: Options) =>
  createDirective<HTMLSelectElement>((field) => {
    const lifetime = new AbortController();
    // After the options themselves have been drawn.
    const stand = () =>
      queueMicrotask(() => {
        field.selectedIndex = chosen();
      });
    const pick = () => {
      select(field.selectedIndex);
      // Done with it, so that it goes once the pointer does.
      field.blur();
    };

    const followed = combined([chosen, names]).subscribe(stand);
    stand();
    field.addEventListener('change', pick, { signal: lifetime.signal });

    return () => {
      followed();
      lifetime.abort();
    };
  });
