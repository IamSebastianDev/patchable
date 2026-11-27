import { derived, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { ModuleSpec } from '@patchable/spec';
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
  ({ blank, existing, library }, close) => {
    const option = ({ spec, id }: Choice) => html`
      <button
        type="button"
        class="tool"
        data-start="${spec.name}"
        data-saved="${id ?? ''}"
        ${on('click', () => close(id === undefined ? { spec } : { spec, id }))}
      >
        ${spec.name}
      </button>
    `;

    return html`
      <div class="grid gap-4">
        <button
          type="button"
          class="tool"
          data-start="blank"
          ${on('click', () => close({ spec: blank }))}
        >
          Create a new module
        </button>
        <div
          class="border-line grid gap-2 border-t pt-4"
          hidden="${derived(library, ({ length }) => length === 0)}"
          data-part="library"
        >
          <span class="text-muted text-xs">Open one of yours</span>
          ${$each(derived(library, (saved) => [...saved])).$as(option)}
        </div>
        <div class="border-line grid gap-2 border-t pt-4">
          <span class="text-muted text-xs">Or start from an existing one</span>
          ${existing.map((spec) => option({ spec }))}
        </div>
      </div>
    `;
  },
);
