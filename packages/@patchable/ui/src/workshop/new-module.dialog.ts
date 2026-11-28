import { derived, grain, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { ModuleSpec } from '@patchable/spec';
import { Plus } from 'lucide';
import { Catalog } from '../catalog/catalog.component.js';
import { createDialog } from '../dialog/create-dialog.js';
import { Icon } from '../shared/icon.component.js';
import type { SavedModule } from './saved-module.js';
import './workshop.component.css';

type NewModuleProps = {
  readonly blank: ModuleSpec;
  readonly existing: readonly ModuleSpec[];
  readonly library: Grain<readonly SavedModule[]>;
};

/** What to start with. A saved module keeps its id, so that saving updates it. */
type Choice = {
  readonly spec: ModuleSpec;
  readonly id?: string;
};

/** Asks what to work on next. */
export const newModuleDialog = createDialog<NewModuleProps, Choice>(
  ({ blank, existing, library }, close) =>
    Catalog<Choice>({
      builtin: grain(existing.map((spec) => ({ spec }))),
      custom: derived(library, (saved) => saved.map(({ id, spec }) => ({ id, spec }))),
      onPick: close,
      action: html`<button
        type="button"
        class="tool"
        data-start="blank"
        ${on('click', () => close({ spec: blank }))}
      >
        ${Icon({ src: Plus, size: 16 })} Blank module
      </button>`,
    }),
);
