import { announceChanged, Rack } from '@patchable/ui';
import { editModule } from '../state/edit-module.js';
import { changed } from '../state/changed.js';
import { choices } from '../state/choices.js';
import { patchFiles as files } from '../state/patch-files.js';
import { rack } from '../state/rack.js';
import { presets } from '../state/presets.js';

/** Says once what has changed under the rack since it was last looked at. */
const announce = () => {
  const names = changed();
  if (names.length === 0) return;

  changed.set([]);
  void announceChanged(names);
};

export const RackPage = () => {
  queueMicrotask(announce);

  return Rack({
    rack,
    choices,
    files,
    presets,
    onEdit: (id) => void editModule(id),
  });
};
