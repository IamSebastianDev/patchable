import { html, on } from '@grainular/nord';
import { createDialog } from './create-dialog.js';
import '../workshop/workshop.component.css';

type LoadingProps = { readonly message: string };

/** Work without a measurable total can still be stopped. */
export const loadingDialog = createDialog<LoadingProps, true>(
  ({ message }, close) => html`
    <div class="grid gap-4" data-part="loading">
      <p class="text-muted text-xs">${message}</p>
      <progress class="accent-accent w-full"></progress>
      <button type="button" class="tool" data-answer="cancel" ${on('click', () => close(null))}>
        Cancel
      </button>
    </div>
  `,
);
