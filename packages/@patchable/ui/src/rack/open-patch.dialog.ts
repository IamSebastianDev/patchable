import { derived } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import { Pencil, Trash2 } from 'lucide';
import { confirmDialog } from '../dialog/confirm.dialog.js';
import { createDialog } from '../dialog/create-dialog.js';
import { openDialog } from '../dialog/open-dialog.js';
import { Icon } from '../shared/icon.component.js';
import { namePatchDialog } from './name-patch.dialog.js';
import type { PatchFiles, SavedPatch } from './patch-files.js';
import '../workshop/workshop.component.css';

type OpenPatchProps = Pick<PatchFiles, 'patches' | 'onRename' | 'onDelete'>;

/** A saved patch to open, or none for an empty rack. */
type Choice = {
  readonly id: string | undefined;
};

const none = () => html`<span class="text-muted text-xs">No saved patches yet.</span>`;

/** The patches there are: to open, and for your own, to rename or delete. */
export const openPatchDialog = createDialog<OpenPatchProps, Choice>(
  ({ patches, onRename, onDelete }, close) => {
    const rename = async ({ id, name }: SavedPatch) => {
      const next = await openDialog(namePatchDialog, {
        caption: 'Rename patch',
        props: { suggestion: name },
      });
      if (next) await onRename(id, next);
    };

    const remove = async ({ id, name }: SavedPatch) => {
      const sure = await openDialog(confirmDialog, {
        caption: 'Delete patch',
        props: { message: `Delete “${name}”? It cannot be brought back.`, action: 'Delete' },
      });
      if (sure) await onDelete(id);
    };

    const own = (patch: SavedPatch) => html`
      <button
        type="button"
        class="tool px-1!"
        title="Rename ${patch.name}"
        data-rename="${patch.name}"
        ${on('click', () => void rename(patch))}
      >
        ${Icon({ src: Pencil, size: 16 })}
      </button>
      <button
        type="button"
        class="tool px-1!"
        title="Delete ${patch.name}"
        data-delete="${patch.name}"
        ${on('click', () => void remove(patch))}
      >
        ${Icon({ src: Trash2, size: 16 })}
      </button>
    `;

    const option = (patch: SavedPatch) => html`
      <div class="flex gap-1">
        <button
          type="button"
          class="tool flex-1"
          data-open="${patch.name}"
          ${on('click', () => close({ id: patch.id }))}
        >
          ${patch.name}
        </button>
        ${patch.fixed ? '' : own(patch)}
      </div>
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
  },
);
