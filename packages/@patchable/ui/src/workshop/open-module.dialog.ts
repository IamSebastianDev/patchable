import { derived, grain, type Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ModuleSpec } from '@patchable/spec';
import { Catalog } from '../catalog/catalog.component.js';
import { createDialog } from '../dialog/create-dialog.js';
import type { SavedModule } from './saved-module.js';

type OpenModuleProps = {
  readonly existing: readonly ModuleSpec[];
  readonly library: Grain<readonly SavedModule[]>;
};

/** One to open. A saved module keeps its id, so that saving updates it. */
type Opened = {
  readonly spec: ModuleSpec;
  readonly id?: string;
};

/** Yours open as they are; a built in one opens as a copy. */
export const openModuleDialog = createDialog<OpenModuleProps, Opened>(
  ({ existing, library }, close) =>
    html`${Catalog<Opened>({
      builtin: grain(existing.map((spec) => ({ spec }))),
      custom: derived(library, (saved) => saved.map(({ id, spec }) => ({ id, spec }))),
      onPick: close,
    })}`,
);
