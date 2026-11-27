import { html, on } from '@grainular/nord';
import { createDialog } from '../dialog/create-dialog.js';
import './workshop.component.css';

type UnsavedProps = {
  /** What has the changes. */
  readonly what: 'module' | 'rack';
  /** A module with problems cannot be saved. */
  readonly canSave: boolean;
};

/** Asks what to do with changes that are about to be left behind. */
export const unsavedDialog = createDialog<UnsavedProps, 'save' | 'leave'>(
  ({ what, canSave }, close) => html`
    <div class="grid gap-4">
      <p class="text-muted text-xs">
        ${
          canSave
            ? `The ${what} has changes that are not saved.`
            : `The ${what} has problems, so its changes cannot be saved.`
        }
      </p>
      <div class="grid grid-cols-3 gap-2">
        <button
          type="button"
          class="tool disabled:cursor-not-allowed disabled:opacity-40"
          data-answer="save"
          disabled="${!canSave}"
          ${on('click', () => close('save'))}
        >
          Save
        </button>
        <button type="button" class="tool" data-answer="leave" ${on('click', () => close('leave'))}>
          Don't save
        </button>
        <button type="button" class="tool" data-answer="cancel" ${on('click', () => close(null))}>
          Cancel
        </button>
      </div>
    </div>
  `,
);
