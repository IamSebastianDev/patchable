import type { Sample, SampleStore } from '@patchable/nodes/factories';

/** A sound as it is kept. */
export type KeptSample = Sample & { readonly id: string };

/** A sound that is always there, and fetched only when it is wanted. */
export type BuiltInSample = {
  readonly id: string;
  readonly name: string;
  readonly load: () => Promise<Sample>;
};

type Options = {
  /** The sounds that are always there, listed first, in this order. */
  readonly builtIn?: readonly BuiltInSample[];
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
export const createSampleStore = ({ builtIn = [], kept, keep, drop }: Options = {}) => {
  const sounds = new Map<string, KeptSample>();
  const watchers = new Set<() => void>();
  // Each built-in sound that has been asked for, so that it is fetched once.
  const fetched = new Map<string, Promise<Sample | undefined>>();

  // One that cannot be fetched is tried again the next time.
  const fetch = ({ id, load }: BuiltInSample) => {
    const found =
      fetched.get(id) ??
      load().catch(() => {
        fetched.delete(id);
        return undefined;
      });
    fetched.set(id, found);

    return found;
  };
  const changed = () => watchers.forEach((told) => told());

  const ready = Promise.resolve(kept).then((all = []) => {
    all.forEach((sample) => sounds.set(sample.id, sample));
    changed();
  });

  const own = () =>
    [...sounds.values()]
      .map(({ id, name }) => ({ id, name }))
      .toSorted((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));

  const store: SampleStore = {
    list: () => [...builtIn.map(({ id, name }) => ({ id, name, fixed: true })), ...own()],
    read: async (id) => {
      const standing = builtIn.find((sample) => sample.id === id);
      return standing ? fetch(standing) : sounds.get(id);
    },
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

  /** A sound of your own, at once; the built-in ones are not among them. */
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
