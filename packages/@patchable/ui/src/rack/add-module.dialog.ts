import { derived, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import { createDialog } from '../dialog/create-dialog.js';
import type { ModuleChoice } from './module-choice.js';
import '../workshop/workshop.component.css';

type AddModuleProps = {
  readonly choices: Grain<readonly ModuleChoice[]>;
};

/** Asks which module to put in the rack. */
export const addModuleDialog = createDialog<AddModuleProps, ModuleChoice>(
  ({ choices }, close) => html`
    <div class="grid gap-2">
      ${$each(derived(choices, (all) => [...all])).$as(
        (choice) => html`
          <button
            type="button"
            class="tool"
            data-add="${choice.spec.name}"
            ${on('click', () => close(choice))}
          >
            ${choice.spec.name}
          </button>
        `,
      )}
    </div>
  `,
);
