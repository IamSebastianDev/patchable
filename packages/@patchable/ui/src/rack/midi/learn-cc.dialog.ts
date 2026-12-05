import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { createDialog } from '../../dialog/create-dialog.js';
import '../../workshop/workshop.component.css';

type LearnProps = { readonly refused: Grain<boolean> };

/** Waits for a control to be moved; whoever opened it closes it once one is. */
export const learnCcDialog = createDialog<LearnProps, never>(
  ({ refused }, close) => html`
    <div class="grid gap-4">
      <p class="text-muted text-xs" data-part="learn-cc">
        ${derived(refused, (denied) =>
          denied
            ? 'MIDI access was refused. Allow it in the site settings of the browser, then try again.'
            : 'Move a control on your MIDI device',
        )}
      </p>
      <button type="button" class="tool" data-answer="cancel" ${on('click', () => close(null))}>
        Cancel
      </button>
    </div>
  `,
);
