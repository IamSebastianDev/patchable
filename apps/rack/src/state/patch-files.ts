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

/** The patch that is always there: the one a new rack starts with. */
const INTRO = { id: 'intro', name: 'INTRO' };

/** Writes the rack as a patch, over one or as a new one. */
const onSave: PatchFiles['onSave'] = async ({ id, name }) => {
  const kept = toKept(rack.patch());
  const patch = await saved.save({ id, name, rack: kept });
  session.set({ patch, saved: JSON.stringify(kept) });
};

/** What the rack holds when a patch is opened: INTRO, a saved one, or an empty one. */
const contents = (id: string | undefined) => {
  if (id === INTRO.id) return { ...starter, screws: rack.screws() };

  const found = saved.patches().find((patch) => patch.id === id);
  if (found) return fromKept(found.rack);

  // A new rack comes with the small supply.
  const source = `builtin:${mkPwr.name}`;
  const unit = { id: 'psu', spec: mkPwr, source, at: { row: 0, x: 0 } };

  return { modules: [unit], cables: [], screws: rack.screws() };
};

/** Swaps the rack for another. INTRO is only ever copied, so saving asks a name. */
const onOpen: PatchFiles['onOpen'] = (id) => {
  rack.replace(contents(id));
  const patch = id === INTRO.id ? undefined : id;
  session.set({ patch, saved: JSON.stringify(toKept(rack.patch())) });
};

export const patchFiles: PatchFiles = {
  patches: derived(saved.patches, (all) => [INTRO, ...all]),
  current: derived(session, ({ patch }) => patch),
  unsaved,
  onSave,
  onOpen,
};
