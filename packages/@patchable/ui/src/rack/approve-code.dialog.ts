import { html, on } from '@grainular/nord';
import { createDialog } from '../dialog/create-dialog.js';
import type { BroughtCode } from './approve-code.js';
import '../workshop/workshop.component.css';

type ApproveProps = {
  readonly modules: readonly BroughtCode[];
};

/** Shows the code that would run, and asks whether it may. */
export const approveCodeDialog = createDialog<ApproveProps, true>(
  ({ modules }, close) => html`
    <div class="grid min-w-0 gap-4">
      <p class="text-muted text-xs">
        This patch brings modules with code of their own, which runs in your browser once it is
        opened. Only allow it if you trust who it is from.
      </p>
      <div class="grid min-w-0 gap-2">
        ${modules.map(
          ({ name, code }) => html`
            <details class="text-xs" data-part="brought-code">
              <summary class="cursor-pointer">${name}</summary>
              <pre class="bg-canvas max-h-48 overflow-auto rounded-sm p-2">
${code.join('\n\n')}</pre>
            </details>
          `,
        )}
      </div>
      <div class="grid grid-cols-2 gap-2">
        <button type="button" class="tool" data-answer="confirm" ${on('click', () => close(true))}>
          Allow and open
        </button>
        <button type="button" class="tool" data-answer="cancel" ${on('click', () => close(null))}>
          Cancel
        </button>
      </div>
    </div>
  `,
);
