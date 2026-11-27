import { html, on } from '@grainular/nord';
import type { ModuleSpec } from '@patchable/spec';
import { createDialog } from '../dialog/create-dialog.js';
import './workshop.component.css';

type NewModuleProps = {
  readonly blank: ModuleSpec;
  readonly existing: readonly ModuleSpec[];
};

/** Asks what a new module should start as. */
export const newModuleDialog = createDialog<NewModuleProps, ModuleSpec>(
  ({ blank, existing }, close) => html`
    <div class="grid gap-4">
      <p class="text-muted text-xs">This replaces the module you have open.</p>
      <button type="button" class="tool" data-start="blank" ${on('click', () => close(blank))}>
        Create a new module
      </button>
      <div class="border-line grid gap-2 border-t pt-4">
        <span class="text-muted text-xs">Or start from an existing one</span>
        ${existing.map(
          (module) => html`
            <button
              type="button"
              class="tool"
              data-start="${module.name}"
              ${on('click', () => close(module))}
            >
              ${module.name}
            </button>
          `,
        )}
      </div>
    </div>
  `,
);
