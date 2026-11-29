import { derived } from '@grainular/grains';
import type { ModuleFolder } from '@patchable/ui';
import { changed } from './changed.js';
import { usedBy } from './delete-module.js';
import { folder } from './folder.js';
import { rack } from './rack.js';

const modules = () => folder.linked()?.modules ?? [];

/** Reads the folder again, and brings the rack's copies of its modules up to date. */
const onRefresh = async () => {
  const before = new Map(modules().map(({ id, updatedAt }) => [id, updatedAt]));
  await folder.refresh();

  const revised = modules().filter(
    ({ id, updatedAt }) =>
      before.get(id) !== updatedAt && rack.modules().some(({ source }) => source === id),
  );
  revised.forEach(({ id, spec }) => rack.revise({ source: id, spec: structuredClone(spec) }));
  changed.update((names) => [...new Set([...names, ...revised.map(({ spec }) => spec.name)])]);
};

/** Lets go of the folder. Its modules leave the rack with it. */
const onUnlink = async () => {
  const gone = new Set(modules().map(({ id }) => id));
  await folder.unlink();
  rack
    .modules()
    .filter(({ source = '' }) => gone.has(source))
    .forEach((module) => rack.remove(module.id));
};

export const folderFiles: ModuleFolder = {
  name: derived(folder.linked, (linked) => linked?.handle.name),
  note: folder.note,
  usedBy: () => [...new Set(modules().flatMap(({ id }) => usedBy(id)))],
  onLink: () => void folder.link(),
  onRefresh: () => void onRefresh(),
  onUnlink: () => void onUnlink(),
};
