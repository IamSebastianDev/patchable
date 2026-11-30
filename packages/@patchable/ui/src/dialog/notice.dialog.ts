import { html, on } from '@grainular/nord';
import { createDialog } from './create-dialog.js';
import '../workshop/workshop.component.css';

type NoticeProps = {
  readonly message: string;
};

/** Says something there is nothing to decide about. */
export const noticeDialog = createDialog<NoticeProps, true>(
  ({ message }, close) => html`
    <div class="grid gap-4">
      <p class="text-muted text-xs" data-part="notice">${message}</p>
      <button type="button" class="tool" data-answer="ok" ${on('click', () => close(true))}>
        OK
      </button>
    </div>
  `,
);
