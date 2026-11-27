import { html, on } from '@grainular/nord';
import { createDialog } from '../dialog/create-dialog.js';
import '../workshop/workshop.component.css';

type ChangedProps = {
  readonly names: readonly string[];
};

export const changedDialog = createDialog<ChangedProps, true>(
  ({ names }, close) => html`
    <div class="grid gap-4">
      <p class="text-muted text-xs">
        These modules changed since you last saw the rack. Knobs stay where they were, and cables
        stay where their jacks still exist.
      </p>
      <ul class="grid gap-1 text-xs" data-part="changed">
        ${names.map((name) => html`<li>${name}</li>`)}
      </ul>
      <button type="button" class="tool" data-answer="ok" ${on('click', () => close(true))}>
        OK
      </button>
    </div>
  `,
);
