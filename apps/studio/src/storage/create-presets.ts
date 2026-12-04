import { grain, readonly } from '@grainular/grains';
import { ModulePresetSchema, type ModulePreset } from '@patchable/spec';
import * as v from 'valibot';
import type { Database } from './open-database.js';

const schema = v.object({ ...ModulePresetSchema.entries, version: v.literal(1) });
const byName = (a: ModulePreset, b: ModulePreset) => a.name.localeCompare(b.name);

type Saving = Omit<ModulePreset, 'id'> & { readonly id?: string };

/** Personal presets never change a module definition or travel with a patch. */
export const createPresets = (database: Database) => {
  const presets = grain<readonly ModulePreset[]>([]);
  const ready = database.all('presets').then((records) => {
    presets.set(
      records
        .flatMap((record) => {
          const parsed = v.safeParse(schema, record);
          return parsed.success ? [parsed.output] : [];
        })
        .toSorted(byName),
    );
  });

  const save = async ({ id = crypto.randomUUID(), ...preset }: Saving) => {
    await ready;
    const entry = v.parse(schema, { ...preset, id, version: 1 });
    await database.put('presets', entry);
    presets.update((all) => [...all.filter((other) => other.id !== id), entry].toSorted(byName));
  };

  const rename = async (id: string, name: string) => {
    await ready;
    const preset = presets().find((entry) => entry.id === id);
    if (preset) await save({ ...preset, name });
  };

  const remove = async (id: string) => {
    await ready;
    await database.remove('presets', id);
    presets.update((all) => all.filter((preset) => preset.id !== id));
  };

  return { presets: readonly(presets), ready, save, rename, remove };
};
