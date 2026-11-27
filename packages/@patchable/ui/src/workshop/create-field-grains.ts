import { grain, type Grain, type WritableGrain } from '@grainular/grains';
import type { Field } from '@patchable/editor';

type Options = {
  /** What the fields are computed from. */
  readonly sources: readonly Grain[];
  readonly current: () => readonly Field[];
  readonly write: (change: { readonly field: Field; readonly text: string }) => void;
};

/**
 * A grain per field name, for an input to bind to. It is kept equal to the state
 * in both directions: what is typed into it is written to the module, and what
 * happens to the module is set on it. Grains stay quiet when set to the value
 * they hold, which is what keeps the two from chasing each other.
 */
export const createFieldGrains = ({ sources, current, write }: Options) => {
  const values = new Map<string, WritableGrain<string>>();

  const find = (name: string) => current().find((field) => field.name === name);
  const read = (name: string) => find(name)?.value ?? '';

  const follow = () => values.forEach((value, name) => value.set(read(name)));
  const subscriptions = sources.map((source) => source.subscribe(follow));

  const create = (name: string) => {
    const value = grain(read(name));

    // Dropped along with the grain itself, so there is nothing to undo.
    value.subscribe((text) => {
      const field = find(name);
      if (!field || text === field.value) return;

      write({ field, text });
      // A refused value changes nothing elsewhere, so put the real one back.
      value.set(read(name));
    });

    values.set(name, value);
    return value;
  };

  return {
    grainFor: (name: string) => values.get(name) ?? create(name),
    /** Stops following the sources, which outlive these grains. */
    stop: () => subscriptions.forEach((unsubscribe) => unsubscribe()),
  };
};
