import type { Sample, SampleStore } from '@patchable/nodes/factories';

/** A sound as it is kept. */
export type KeptSample = Sample & { readonly id: string };

type Options = {
  /** What was kept before. */
  readonly kept?: Promise<readonly KeptSample[]>;
  /** Writes one away. */
  readonly keep?: (sample: KeptSample) => Promise<void>;
  /** Throws one away. */
  readonly drop?: (id: string) => Promise<void>;
};

/**
 * The sounds there are, held in memory. Where they last is up to whoever makes
 * it; left to itself they are gone with the page.
 */
export const createSampleStore = ({ kept, keep, drop }: Options = {}) => {
  const sounds = new Map<string, KeptSample>();
  const watchers = new Set<() => void>();
  const changed = () => watchers.forEach((told) => told());

  const ready = Promise.resolve(kept).then((all = []) => {
    all.forEach((sample) => sounds.set(sample.id, sample));
    changed();
  });

  const store: SampleStore = {
    list: () =>
      [...sounds.values()]
        .map(({ id, name }) => ({ id, name }))
        .toSorted((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true })),
    read: async (id) => sounds.get(id),
    add: async (sample, id = crypto.randomUUID()) => {
      const entry = { ...sample, id };
      sounds.set(id, entry);
      changed();
      await keep?.(entry);

      return id;
    },
    watch: (told) => {
      watchers.add(told);

      return () => void watchers.delete(told);
    },
  };

  /** A sound there is, at once. */
  const peek = (id: string) => sounds.get(id);

  const rename = async (id: string, name: string) => {
    const found = sounds.get(id);
    if (found) await store.add({ ...found, name }, id);
  };

  const remove = async (id: string) => {
    sounds.delete(id);
    changed();
    await drop?.(id);
  };

  return { ...store, peek, rename, remove, ready };
};
