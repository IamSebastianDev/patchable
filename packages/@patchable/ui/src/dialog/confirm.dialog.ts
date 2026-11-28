import { html, on } from '@grainular/nord';
import { createDialog } from './create-dialog.js';
import '../workshop/workshop.component.css';

type ConfirmProps = {
  readonly message: string;
  /** What the button that goes ahead says. */
  readonly action: string;
};

/** Asks once more before something that cannot be taken back. */
export const confirmDialog = createDialog<ConfirmProps, true>(
  ({ message, action }, close) => html`
    <div class="grid gap-4">
      <p class="text-muted text-xs">${message}</p>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" class="tool" data-answer="confirm" ${on('click', () => close(true))}>
          ${action}
        </button>
        <button type="button" class="tool" data-answer="cancel" ${on('click', () => close(null))}>
          Cancel
        </button>
      </div>
    </div>
  `,
);
