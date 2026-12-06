import { combined, derived } from '@grainular/grains';
import { builtInSource, grundtonPower } from '@patchable/modules';
import { announce, type PatchFiles } from '@patchable/ui';
import { type RackPatch, soundFromText, soundToText } from '@patchable/rack';
import { garden } from '../patch/garden.js';
import { house } from '../patch/house.js';
import { machine } from '../patch/machine.js';
import { monsoon } from '../patch/monsoon.js';
import { starter } from '../patch/starter.js';
import { wood } from '../patch/wood.js';
import { foundHere } from '../share/found-here.js';
import { patchLink } from '../share/patch-link.js';
import { readModuleUrl } from '../share/read-module-url.js';
import { patchModules } from '../community/patch-modules.js';
import { createCommunityOpener } from '../community/create-community-opener.js';
import { siteUrl } from '../site-url.js';
import { patchFile, readPatchFile } from '../storage/patch-file.js';
import { patches as saved } from './patches.js';
import { fromKept } from './from-kept.js';
import { incoming } from './incoming.js';
import { choices as offered } from './choices.js';
import { rack } from './rack.js';
import { samples } from './samples.js';
import { session, unsaved } from './session.js';
import { toKept } from './to-kept.js';
import { community } from './community.js';
import { patchFavorites } from './patch-favorites.js';
import { library } from './library.js';
import { mayRun } from './may-run.js';

/**
 * The patches that are always there, from the simplest to the busiest: the one a
 * new rack starts with, a small wooden ensemble, a house beat, a garden of
 * samples, a machine that plays itself and rain on a window.
 */
const BUILT_IN = [
  { id: 'intro', name: 'INTRO', fixed: true, patch: starter },
  { id: 'wood', name: 'WOOD', fixed: true, patch: wood },
  { id: 'house', name: 'HOUSE', fixed: true, patch: house },
  { id: 'garden', name: 'GARDEN', fixed: true, patch: garden },
  { id: 'machine', name: 'MACHINE', fixed: true, patch: machine },
  { id: 'monsoon', name: 'MONSOON', fixed: true, patch: monsoon },
];
const builtIn = (id: string | undefined) => BUILT_IN.find((entry) => entry.id === id);

/** Writes the rack as a patch, over one or as a new one. */
const onSave: PatchFiles['onSave'] = async ({ id, name }) => {
  const kept = toKept(rack.patch());
  const modules = Object.fromEntries(
    rack.patch().modules.map(({ source = '', spec }) => [source, spec.id]),
  );
  const patch = await saved.save({ id, name, rack: kept, modules });
  session.set({ patch, saved: JSON.stringify(kept) });
};

/** What the rack holds when a patch is opened: a built-in, a saved one, or an empty one. */
const contents = (id: string | undefined) => {
  const own = builtIn(id);
  if (own) return own.patch;

  const found = saved.patches().find((patch) => patch.id === id);
  if (found) return fromKept(found.rack);

  // A new rack comes with a supply.
  const source = builtInSource(grundtonPower);
  const unit = { id: 'psu', spec: grundtonPower, source, at: { row: 0, x: 0 } };

  return { modules: [unit], cables: [], screws: rack.screws(), caseStyle: rack.caseStyle() };
};

/** Swaps the rack for another. A built-in is only ever copied, so saving asks a name. */
const onOpen: PatchFiles['onOpen'] = async (id) => {
  const published = community.catalog().patches.find(({ file }) => `community:${file}` === id);
  if (published) {
    const local = await keepCommunity(published.file);
    return onOpen(local);
  }

  const local = saved.patches().find((patch) => patch.id === id);
  if (id && !local && !builtIn(id)) throw new Error('That patch is no longer available.');
  const resolved = local
    ? foundHere({ rack: local.rack, names: local.modules ?? {}, here: offered() })
    : undefined;
  rack.replace(resolved ? fromKept(resolved.rack) : contents(id));
  const own = builtIn(id) ? { from: id } : { patch: id };
  session.set({ ...own, saved: JSON.stringify(toKept(rack.patch())) });
  if (resolved?.missing.length) sayMissing(resolved.missing);
};

/** The rack as a file would be written, but for the sounds it plays. */
const written = () => {
  const current = saved.patches().find((patch) => patch.id === session().patch);
  const patch = rack.patch();
  const modules = Object.fromEntries(
    patch.modules.map(({ source = '', spec }) => [source, spec.id]),
  );

  return {
    name: current?.name ?? 'Patch',
    creator: current?.creator,
    description: current?.description,
    tags: current?.tags,
    rack: toKept(patch),
    modules,
  };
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

const keepCommunity = createCommunityOpener({ patches: saved, origin: siteUrl, takeSounds });

/** Says which modules a patch asked for that are not here. */
const sayMissing = (missing: readonly string[]) =>
  void announce({
    caption: 'Modules missing',
    message: `Not here, so left out: ${missing.join(', ')}. Add them to your modules, then open the patch again.`,
  });

/** Puts the patch in a file into the rack, or says why not. */
const onImport: PatchFiles['onImport'] = async (text) => {
  const read = readPatchFile(text);
  if (!read) return 'That is not a patch.';

  try {
    await takeSounds(read.sounds);
  } catch {
    return 'A sound in that file is broken.';
  }

  const { rack: kept, missing } = foundHere({
    rack: read.rack,
    names: read.modules,
    here: offered(),
  });
  rack.replace(fromKept(kept));
  // Not saved anywhere here yet, which it says.
  session.set({ patch: undefined, saved: '' });
  if (missing.length > 0) sayMissing(missing);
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

/** Definitions are downloaded only from this explicit library action. */
const onDownloadModule = async (address: string) => {
  const { spec, message } = await readModuleUrl(address);
  if (!spec) throw new Error(message || 'The module could not be downloaded.');
  if (offered().some(({ spec: present }) => present.id === spec.id)) return;
  if (await mayRun([spec])) await library.save({ id: undefined, spec });
};

const listed = derived(
  combined([saved.patches, offered, community.catalog, patchFavorites.ids]),
  ([local, here, catalog, favorites]) => {
    const details = (
      kept: Parameters<typeof patchModules>[0]['rack'],
      names: Readonly<Record<string, string>>,
    ) => patchModules({ rack: kept, names, here, published: catalog.modules, origin: siteUrl });

    return [
      ...BUILT_IN.map(({ id, name, fixed, patch }) => {
        const kept = toKept(patch);
        return {
          id,
          name,
          fixed,
          favorite: favorites.includes(id),
          rack: kept,
          modules: details(kept, {}),
        };
      }),
      ...local.map((patch) => ({
        ...patch,
        favorite: favorites.includes(patch.source ?? patch.id),
        modules: details(patch.rack, patch.modules ?? {}),
      })),
      ...catalog.patches.map((patch) => {
        const id = `community:${patch.file}`;
        return {
          ...patch,
          id,
          community: true,
          favorite: favorites.includes(id),
          modules: details(patch.rack, patch.modules),
        };
      }),
    ];
  },
);

export const patchFiles: PatchFiles = {
  title,
  onRename,
  onDelete,
  patches: listed,
  onBrowse: community.load,
  onFavorite: (id) =>
    patchFavorites.toggle(saved.patches().find((patch) => patch.id === id)?.source ?? id),
  onDownloadModule,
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
