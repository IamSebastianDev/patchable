import { navigate } from '@grainular/router';
import type { ModuleSpec } from '@patchable/spec';
import { mayLeave } from '@patchable/ui';
import { editor } from './editor.js';
import { library } from './library.js';
import { saveModule } from './save-module.js';

type Opened = {
  readonly spec: ModuleSpec;
  readonly source?: string | undefined;
};

/**
 * Takes a module to the workshop. One of the library opens as itself, and any
 * other as a copy. What is open there unsaved is asked about first, unless it is
 * that very module, which is then gone back to as it was left.
 */
export const openModule = async ({ spec, source }: Opened) => {
  const saved = library.modules().find((entry) => entry.id === source);
  const already = saved !== undefined && editor.saved().id === saved.id;
  if (!already) {
    if (!(await mayLeave({ editor, onSave: saveModule }))) return;

    editor.start(saved?.spec ?? spec, saved?.id);
  }

  navigate('/workshop');
};
