import { derived } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import { Pencil, Trash2 } from 'lucide';
import { confirmDialog } from '../dialog/confirm.dialog.js';
import { createDialog } from '../dialog/create-dialog.js';
import { openDialog } from '../dialog/open-dialog.js';
import { namePatchDialog } from '../rack/name-patch.dialog.js';
import { Icon } from '../shared/icon.component.js';
import type { SoundFiles } from './sound-files.js';
import '../workshop/workshop.component.css';

type Sound = ReturnType<SoundFiles['sounds']>[number];

const none = () => html`<span class="text-muted text-xs">No sounds yet.</span>`;

/** What deleting a sound would mean, in words. */
const warning = (name: string, patches: readonly string[]) =>
  patches.length > 0
    ? `Delete “${name}”? ${patches.join(', ')} would play nothing where it was. It cannot be brought back.`
    : `Delete “${name}”? It cannot be brought back.`;

/** The library of sounds, to rename them or throw them away. */
export const soundsDialog = createDialog<SoundFiles, true>(
  ({ sounds, onRename, onDelete, usedBy }) => {
    const rename = async ({ id, name }: Sound) => {
      const next = await openDialog(namePatchDialog, {
        caption: 'Rename sound',
        props: { suggestion: name },
      });
      if (next) await onRename(id, next);
    };

    const remove = async ({ id, name }: Sound) => {
      const sure = await openDialog(confirmDialog, {
        caption: 'Delete sound',
        props: { message: warning(name, usedBy(id)), action: 'Delete' },
      });
      if (sure) await onDelete(id);
    };

    const row = (sound: Sound) => html`
      <div class="flex items-center gap-1" data-sound="${sound.name}">
        <span class="text-panel-ink min-w-0 flex-1 truncate text-xs">${sound.name}</span>
        <button
          type="button"
          class="tool px-1!"
          title="Rename ${sound.name}"
          data-rename="${sound.name}"
          ${on('click', () => void rename(sound))}
        >
          ${Icon({ src: Pencil, size: 16 })}
        </button>
        <button
          type="button"
          class="tool px-1!"
          title="Delete ${sound.name}"
          data-delete="${sound.name}"
          ${on('click', () => void remove(sound))}
        >
          ${Icon({ src: Trash2, size: 16 })}
        </button>
      </div>
    `;

    return html`
      <div class="grid max-h-96 gap-2 overflow-y-auto">
        ${$each(derived(sounds, (all) => [...all]))
          .$as(row)
          .$empty(none)}
      </div>
    `;
  },
);
