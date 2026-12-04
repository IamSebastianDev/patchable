import { grain, readonly } from '@grainular/grains';
import * as v from 'valibot';
import type { Database } from './open-database.js';
import { PatchSchema, type StoredPatch } from './patch-schema.js';
import type { KeptRack } from './rack-schema.js';

const byName = (a: StoredPatch, b: StoredPatch) => a.name.localeCompare(b.name);

type Saving = {
  /** The patch to write over, or none for a new one. */
  readonly id?: string | undefined;
  readonly name: string;
  readonly rack: KeptRack;
  readonly modules?: Readonly<Record<string, string>>;
  readonly creator?: string;
  readonly description?: string;
  readonly tags?: string[];
  readonly source?: string;
};

/** The saved patches: what the database holds, kept in a grain by name. */
export const createPatches = (database: Database) => {
  const patches = grain<readonly StoredPatch[]>([]);

  const keep = (entries: readonly StoredPatch[]) => {
    const ids = new Set(entries.map(({ id }) => id));
    patches.update((all) => [...all.filter(({ id }) => !ids.has(id)), ...entries].toSorted(byName));
  };

  // A record that no longer fits is left where it is, and not offered.
  const ready = database.all('patches').then((records) =>
    keep(
      records.flatMap((record) => {
        const read = v.safeParse(PatchSchema, record);
        return read.success ? [read.output] : [];
      }),
    ),
  );

  const save = async ({ id = crypto.randomUUID(), ...values }: Saving) => {
    const previous = patches().find((patch) => patch.id === id);
    const entry = { ...previous, ...values, id, version: 1, updatedAt: Date.now() } as const;
    await database.put('patches', entry);
    keep([entry]);

    return id;
  };

  const remove = async (id: string) => {
    await database.remove('patches', id);
    patches.update((all) => all.filter((patch) => patch.id !== id));
  };

  return { patches: readonly(patches), ready, save, remove };
};
