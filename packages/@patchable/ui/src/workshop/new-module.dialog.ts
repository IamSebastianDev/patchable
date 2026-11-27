import { derived, grain, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { ModuleSpec } from '@patchable/spec';
import { Catalog } from '../catalog/catalog.component.js';
import { createDialog } from '../dialog/create-dialog.js';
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
  ({ blank, existing, library }, close) => html`
    <div class="grid gap-4">
      <button
        type="button"
        class="tool"
        data-start="blank"
        ${on('click', () => close({ spec: blank }))}
      >
        Create a new module
      </button>
      <div class="border-line grid gap-2 border-t pt-4">
        <span class="text-muted text-xs">Or start from one there is</span>
        ${Catalog<Choice>({
          builtin: grain(existing.map((spec) => ({ spec }))),
          custom: derived(library, (saved) => saved.map(({ id, spec }) => ({ id, spec }))),
          onPick: close,
        })}
      </div>
    </div>
  `,
);
