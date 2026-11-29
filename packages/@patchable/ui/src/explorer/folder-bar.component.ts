import { derived } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { confirmDialog } from '../dialog/confirm.dialog.js';
import { openDialog } from '../dialog/open-dialog.js';
import type { ModuleFolder } from './module-folder.js';

/** Links a folder of module files, reads it again, or lets it go. */
export const FolderBar = ({ name, note, usedBy, onLink, onRefresh, onUnlink }: ModuleFolder) => {
  const unlinked = derived(name, (folder) => folder === undefined);

  const unlink = async () => {
    const users = usedBy();
    const warning = users.length > 0 ? ` Its modules are used by ${users.join(', ')}.` : '';
    const sure = await openDialog(confirmDialog, {
      caption: 'Unlink folder',
      props: { message: `Stop reading “${name()}”?${warning}`, action: 'Unlink' },
    });
    if (sure) onUnlink();
  };

  return html`
    <div class="border-line flex flex-wrap items-center gap-2 border-b px-4 py-2 text-xs">
      <button
        type="button"
        class="tool"
        data-folder="link"
        hidden="${derived(unlinked, (none) => !none)}"
        ${on('click', onLink)}
      >
        Link a folder…
      </button>
      <span class="text-muted" data-folder="name" hidden="${unlinked}">
        Folder: ${derived(name, (folder) => folder ?? '')}
      </span>
      <button
        type="button"
        class="tool"
        data-folder="refresh"
        hidden="${unlinked}"
        ${on('click', onRefresh)}
      >
        Refresh
      </button>
      <button
        type="button"
        class="tool"
        data-folder="unlink"
        hidden="${unlinked}"
        ${on('click', () => void unlink())}
      >
        Unlink
      </button>
      <span class="text-danger" data-folder="note" hidden="${derived(note, (text) => !text)}">
        ${note}
      </span>
    </div>
  `;
};
