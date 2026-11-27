import { derived, type Grain } from '@grainular/grains';
import { Catalog } from '../catalog/catalog.component.js';
import { createDialog } from '../dialog/create-dialog.js';
import type { ModuleChoice } from './module-choice.js';

type AddModuleProps = {
  readonly choices: Grain<readonly ModuleChoice[]>;
};

/** Asks which module to put in the rack. */
export const addModuleDialog = createDialog<AddModuleProps, ModuleChoice>(({ choices }, close) =>
  Catalog<ModuleChoice>({
    builtin: derived(choices, (all) => all.filter(({ custom }) => !custom)),
    custom: derived(choices, (all) => all.filter(({ custom }) => custom)),
    onPick: close,
  }),
);
