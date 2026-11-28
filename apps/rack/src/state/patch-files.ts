import { combined, derived } from '@grainular/grains';
import { mkPwr } from '@patchable/modules';
import type { ModuleSpec } from '@patchable/spec';
import type { PatchFiles } from '@patchable/ui';
import { starter } from '../patch/starter.js';
import { patchFile, readPatchFile } from '../storage/patch-file.js';
import { patches as saved } from './patches.js';
import { fromKept } from './from-kept.js';
import { library } from './library.js';
import { rack } from './rack.js';
import { session, unsaved } from './session.js';
import { specOf } from './spec-of.js';
import { toKept } from './to-kept.js';

/** The patch that is always there: the one a new rack starts with. */
const INTRO = { id: 'intro', name: 'INTRO', fixed: true };

/** Writes the rack as a patch, over one or as a new one. */
const onSave: PatchFiles['onSave'] = async ({ id, name }) => {
  const kept = toKept(rack.patch());
  const patch = await saved.save({ id, name, rack: kept });
  session.set({ patch, saved: JSON.stringify(kept) });
};

/** What the rack holds when a patch is opened: INTRO, a saved one, or an empty one. */
const contents = (id: string | undefined) => {
  if (id === INTRO.id) return starter;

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

/** The rack as a file, under the name of its patch. */
const onExport: PatchFiles['onExport'] = () => {
  const current = saved.patches().find((patch) => patch.id === session().patch);
  const patch = rack.patch();
  const modules = Object.fromEntries(patch.modules.map(({ source = '', spec }) => [source, spec]));

  return patchFile({ name: current?.name ?? 'Patch', rack: toKept(patch), modules });
};

/**
 * Where an imported module is to be had from here. One that is not known goes
 * into the library, so that it is still there after a reload.
 */
const adopt = async ([source, spec]: readonly [string, ModuleSpec]) => {
  if (specOf(source)) return [source, source] as const;

  const id = source.startsWith('builtin:') ? undefined : source;
  return [source, await library.save({ id, spec })] as const;
};

/** Puts the patch in a file into the rack, or says why not. */
const onImport: PatchFiles['onImport'] = async (text) => {
  const read = readPatchFile(text);
  if (!read) return 'That file is not a patch, or holds a module that is broken.';

  const sources = new Map(await Promise.all([...read.modules].map(adopt)));
  const modules = read.rack.modules.map((module) => ({
    ...module,
    source: sources.get(module.source) ?? module.source,
  }));

  rack.replace(fromKept({ ...read.rack, modules }));
  // Not saved anywhere here yet, which it says.
  session.set({ patch: undefined, saved: '' });
  return undefined;
};

const onRename: PatchFiles['onRename'] = async (id, name) => {
  const found = saved.patches().find((patch) => patch.id === id);
  if (found) await saved.save({ id, name, rack: found.rack });
};

/** The rack keeps what it holds; it only stops being that patch. */
const onDelete: PatchFiles['onDelete'] = async (id) => {
  await saved.remove(id);
  if (session().patch === id) session.set({ patch: undefined, saved: '' });
};

export const patchFiles: PatchFiles = {
  onRename,
  onDelete,
  patches: derived(saved.patches, (all) => [INTRO, ...all]),
  current: derived(session, ({ patch }) => patch),
  unsaved,
  onSave,
  onOpen,
  // Follows the rack, and the name it goes by.
  text: derived(combined([rack.patch, session, saved.patches]), () => onExport().text),
  onExport,
  onImport,
};
