import { Workshop } from '@patchable/ui';
import { deleteModule, usedBy } from '../state/delete-module.js';
import { editor } from '../state/editor.js';
import { library } from '../state/library.js';
import { saveModule } from '../state/save-module.js';

export const WorkshopPage = () =>
  Workshop({
    editor,
    library: library.modules,
    onSave: saveModule,
    onDeleteModule: deleteModule,
    usedBy,
  });
