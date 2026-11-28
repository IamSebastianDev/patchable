import { navigate } from '@grainular/router';
import { mayLeave } from '@patchable/ui';
import { editor } from './editor.js';
import { library } from './library.js';
import { rack } from './rack.js';
import { saveModule } from './save-module.js';

/**
 * Takes a module of the rack to the workshop. One of the library opens as itself,
 * and any other as a copy. What is open there unsaved is asked about first, unless
 * it is that very module, which is then gone back to as it was left.
 */
export const editModule = async (id: string) => {
  const module = rack.modules().find((other) => other.id === id);
  if (!module) return;

  const saved = library.modules().find((entry) => entry.id === module.source);
  const already = saved !== undefined && editor.saved().id === saved.id;
  if (!already) {
    if (!(await mayLeave({ editor, onSave: saveModule }))) return;

    editor.start(saved?.spec ?? module.spec, saved?.id);
  }

  navigate('/workshop');
};
