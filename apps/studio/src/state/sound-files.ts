import { grain } from '@grainular/grains';
import type { SoundFiles } from '@patchable/ui';
import { patches } from './patches.js';
import { rack } from './rack.js';
import { samples } from './samples.js';

/** The ones of your own, which are all there is to look after. */
const own = () => samples.list().filter(({ fixed }) => !fixed);
const listed = grain(own());
samples.watch(() => listed.set(own()));

/** Whether any module there picks a sound. */
const picks = (
  modules: readonly { readonly choices?: Readonly<Record<string, string>> | undefined }[],
  id: string,
) => modules.some(({ choices = {} }) => Object.values(choices).includes(id));

export const soundFiles: SoundFiles = {
  sounds: listed,
  onRename: samples.rename,
  onDelete: samples.remove,
  usedBy: (id) => [
    ...(picks(rack.patch().modules, id) ? ['The rack as it is'] : []),
    ...patches
      .patches()
      .filter((patch) => picks(patch.rack.modules, id))
      .map(({ name }) => `“${name}”`),
  ],
};
