import { Workshop } from '@patchable/ui';
import { bench } from '../state/bench.js';
import { deleteModule, usedBy } from '../state/delete-module.js';
import { editor } from '../state/editor.js';
import { library } from '../state/library.js';
import { mayImport } from '../state/may-import.js';
import { saveModule } from '../state/save-module.js';

export const WorkshopPage = () =>
  Workshop({
    editor,
    bench,
    library: library.modules,
    onSave: saveModule,
    onDeleteModule: deleteModule,
    usedBy,
    mayImport,
  });
