import { moduleFile } from '@patchable/editor';
import { moduleDraw } from '@patchable/rack';
import { download, ModuleExplorer } from '@patchable/ui';
import { choices } from '../state/choices.js';
import { deleteModule, usedBy } from '../state/delete-module.js';
import { openModule } from '../state/open-module.js';
import { rack } from '../state/rack.js';

export const ModulesPage = () =>
  ModuleExplorer({
    choices,
    racked: rack.modules,
    draw: moduleDraw,
    usedBy,
    onAdd: ({ spec, source }) => void rack.add({ spec, source }),
    onOpen: (choice) => void openModule(choice),
    onExport: ({ spec }) => download(moduleFile(spec)),
    onDelete: ({ source }) => void deleteModule(source),
  });
