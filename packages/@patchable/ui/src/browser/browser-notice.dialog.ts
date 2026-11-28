import { html, on } from '@grainular/nord';
import { createDialog } from '../dialog/create-dialog.js';
import '../workshop/workshop.component.css';

/** Says that this browser is not the one the app is made for. */
export const browserNoticeDialog = createDialog<Record<string, never>, true>(
  (_, close) => html`
    <div class="grid gap-4">
      <p class="text-muted text-xs">
        Patchable is made for Google Chrome, which we recommend. In this browser some things may
        look or work differently, or not at all.
      </p>
      <button type="button" class="tool" data-answer="confirm" ${on('click', () => close(true))}>
        Continue anyway
      </button>
    </div>
  `,
);
