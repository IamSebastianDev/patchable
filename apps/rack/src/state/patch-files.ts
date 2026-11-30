import { combined, derived } from '@grainular/grains';
import { grundtonPower } from '@patchable/modules';
import type { ModuleSpec } from '@patchable/spec';
import { approveCode, type PatchFiles } from '@patchable/ui';
import { type RackPatch, soundFromText, soundToText } from '@patchable/rack';
import { acid } from '../patch/acid.js';
import { clouds } from '../patch/clouds.js';
import { generative } from '../patch/generative.js';
import { sampling } from '../patch/sampling.js';
import { starter } from '../patch/starter.js';
import { patchLink } from '../share/patch-link.js';
import { unknownCode } from '../share/unknown-code.js';
import { patchFile, readPatchFile } from '../storage/patch-file.js';
import { patches as saved } from './patches.js';
import { fromKept } from './from-kept.js';
import { incoming } from './incoming.js';
import { library } from './library.js';
import { rack } from './rack.js';
import { samples } from './samples.js';
import { session, unsaved } from './session.js';
import { knownSpecs, specOf } from './spec-of.js';
import { toKept } from './to-kept.js';

/**
 * The patches that are always there: the one a new rack starts with, one that
 * plays itself at length, an acid beat, one of samplers, and one of granular clouds.
 */
const BUILT_IN = [
  { id: 'intro', name: 'INTRO', fixed: true, patch: starter },
  { id: 'generative', name: 'GENERATIVE', fixed: true, patch: generative },
  { id: 'acid', name: 'ACID', fixed: true, patch: acid },
  { id: 'sampling', name: 'SAMPLING', fixed: true, patch: sampling },
  { id: 'clouds', name: 'DRIZZLE', fixed: true, patch: clouds },
];
const builtIn = (id: string | undefined) => BUILT_IN.find((entry) => entry.id === id);

/** Writes the rack as a patch, over one or as a new one. */
const onSave: PatchFiles['onSave'] = async ({ id, name }) => {
  const kept = toKept(rack.patch());
  const patch = await saved.save({ id, name, rack: kept });
  session.set({ patch, saved: JSON.stringify(kept) });
};

/** What the rack holds when a patch is opened: a built-in, a saved one, or an empty one. */
const contents = (id: string | undefined) => {
  const own = builtIn(id);
  if (own) return own.patch;

  const found = saved.patches().find((patch) => patch.id === id);
  if (found) return fromKept(found.rack);

  // A new rack comes with a supply.
  const source = `builtin:${grundtonPower.name}`;
  const unit = { id: 'psu', spec: grundtonPower, source, at: { row: 0, x: 0 } };

  return { modules: [unit], cables: [], screws: rack.screws(), caseStyle: rack.caseStyle() };
};

/** Swaps the rack for another. A built-in is only ever copied, so saving asks a name. */
const onOpen: PatchFiles['onOpen'] = (id) => {
  rack.replace(contents(id));
  const own = builtIn(id) ? { from: id } : { patch: id };
  session.set({ ...own, saved: JSON.stringify(toKept(rack.patch())) });
};

/** The rack as a file would be written, but for the sounds it plays. */
const written = () => {
  const current = saved.patches().find((patch) => patch.id === session().patch);
  const patch = rack.patch();
  const modules = Object.fromEntries(patch.modules.map(({ source = '', spec }) => [source, spec]));

  return { name: current?.name ?? 'Patch', rack: toKept(patch), modules };
};

/** The sounds picked anywhere in a rack: what is picked that is a sound's id. */
const soundsOf = ({ modules }: RackPatch) =>
  Object.fromEntries(
    modules
      .flatMap(({ choices = {} }) => Object.values(choices))
      .flatMap((id) => {
        const sound = samples.peek(id);
        return sound ? [[id, soundToText(sound)] as const] : [];
      }),
  );

/** The rack as a file, under the name of its patch. */
const onExport: PatchFiles['onExport'] = () =>
  patchFile({ ...written(), sounds: soundsOf(rack.patch()) });

/**
 * A link to the rack as it stands. Sounds are too long for one, so those of your
 * own are left out, and counted.
 */
const onLink: PatchFiles['onLink'] = async () => ({
  url: await patchLink({ origin: window.location.origin, ...written() }),
  left: Object.keys(soundsOf(rack.patch())).filter((id) => !id.startsWith('builtin:')).length,
});

/** Takes into the library what a file carries and is not there yet. */
const takeSounds = (sounds: NonNullable<ReturnType<typeof readPatchFile>>['sounds']) =>
  Promise.all(
    Object.entries(sounds)
      .filter(([id]) => !samples.peek(id))
      .map(([id, sound]) => samples.add(soundFromText(sound), id)),
  );

/**
 * Where an imported module is to be had from here. One that is not known goes
 * into the library, so that it is still there after a reload.
 */
const adopt = async ([source, spec]: readonly [string, ModuleSpec]) => {
  if (specOf(source)) return [source, source] as const;

  // What a built-in or a folder goes by is not to be taken in the library.
  const id = /^(builtin|folder):/.test(source) ? undefined : source;
  return [source, await library.save({ id, spec })] as const;
};

/** Puts the patch in a file into the rack, or says why not. */
const onImport: PatchFiles['onImport'] = async (text) => {
  const read = readPatchFile(text);
  if (!read) return 'That is not a patch, or holds a module that is broken.';

  // Only what is not to be had here is taken, and so only that can bring code.
  const brought = [...read.modules].flatMap(([source, spec]) => (specOf(source) ? [] : [spec]));
  const code = unknownCode(brought, knownSpecs());
  if (code.length > 0 && !(await approveCode(code))) {
    return 'Not opened, as its code was not allowed to run.';
  }

  try {
    await takeSounds(read.sounds);
  } catch {
    return 'A sound in that file is broken.';
  }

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

/** What the patch is called: as it was saved, or the built-in it was opened from. */
const title = derived(
  combined([saved.patches, session]),
  ([all, { patch, from }]) =>
    all.find(({ id }) => id === patch)?.name ?? builtIn(from)?.name ?? 'Unnamed patch',
);

export const patchFiles: PatchFiles = {
  title,
  onRename,
  onDelete,
  patches: derived(saved.patches, (all) => [
    ...BUILT_IN.map(({ id, name, fixed }) => ({ id, name, fixed })),
    ...all,
  ]),
  current: derived(session, ({ patch }) => patch),
  unsaved,
  onSave,
  onOpen,
  // Follows the rack, and the name it goes by. Sounds are left out: they are
  // long, and it is looked at.
  text: derived(combined([rack.patch, session, saved.patches]), () => patchFile(written()).text),
  onExport,
  onImport,
  onLink,
  incoming,
};
