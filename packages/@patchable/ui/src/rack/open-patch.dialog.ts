import { derived, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import { createDialog } from '../dialog/create-dialog.js';
import type { SavedPatch } from './patch-files.js';
import '../workshop/workshop.component.css';

type OpenPatchProps = {
  readonly patches: Grain<readonly SavedPatch[]>;
};

/** A saved patch to open, or none for an empty rack. */
type Choice = {
  readonly id: string | undefined;
};

const none = () => html`<span class="text-muted text-xs">No saved patches yet.</span>`;

export const openPatchDialog = createDialog<OpenPatchProps, Choice>(({ patches }, close) => {
  const option = ({ id, name }: SavedPatch) => html`
    <button type="button" class="tool" data-open="${name}" ${on('click', () => close({ id }))}>
      ${name}
    </button>
  `;
  return html`
    <div class="grid gap-4">
      <button
        type="button"
        class="tool"
        data-open=""
        ${on('click', () => close({ id: undefined }))}
      >
        Empty rack
      </button>
      <div class="border-line grid gap-2 border-t pt-4">
        ${$each(derived(patches, (all) => [...all]))
          .$as(option)
          .$empty(none)}
      </div>
    </div>
  `;
});
