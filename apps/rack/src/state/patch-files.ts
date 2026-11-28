import { derived } from '@grainular/grains';
import { mkPwr } from '@patchable/modules';
import type { PatchFiles } from '@patchable/ui';
import { starter } from '../patch/starter.js';
import { createPatches } from '../storage/create-patches.js';
import { database } from './database.js';
import { fromKept } from './from-kept.js';
import { rack } from './rack.js';
import { session, unsaved } from './session.js';
import { toKept } from './to-kept.js';

const saved = createPatches(database);

/** Writes the rack as a patch, over one or as a new one. */
const onSave: PatchFiles['onSave'] = async ({ id, name }) => {
  const kept = toKept(rack.patch());
  const patch = await saved.save({ id, name, rack: kept });
  session.set({ patch, saved: JSON.stringify(kept) });
};

/** Swaps the rack for a saved patch, or for an empty one. */
const onOpen: PatchFiles['onOpen'] = (id) => {
  const found = saved.patches().find((patch) => patch.id === id);
  // A new rack comes with the small supply.
  const source = `builtin:${mkPwr.name}`;
  const unit = { id: 'psu', spec: mkPwr, source, at: { row: 0, x: 0 } };
  const empty = { modules: [unit], cables: [], screws: rack.screws() };

  rack.replace(found ? fromKept(found.rack) : empty);
  session.set({ patch: found?.id, saved: JSON.stringify(toKept(rack.patch())) });
};

/** Puts the intro patch in the rack, as a patch not yet saved under a name. */
const onIntro = () => {
  rack.replace({ ...starter, screws: rack.screws() });
  session.set({ patch: undefined, saved: JSON.stringify(toKept(rack.patch())) });
};

export const patchFiles: PatchFiles = {
  patches: saved.patches,
  current: derived(session, ({ patch }) => patch),
  unsaved,
  onSave,
  onOpen,
  onIntro,
};
