import { combined, derived, grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { download } from '../shared/download.js';
import { JsonView } from '../shared/json-view.component.js';
import { linkNotice } from './link-notice.js';
import type { PatchActions } from './patch-actions.js';
import type { PatchFiles } from './patch-files.js';
import '../workshop/workshop.component.css';

type PatchBarProps = PatchFiles & Pick<PatchActions, 'mayReplace'>;

/** The patch in the rack: its name, and taking it to and from a file. */
export const PatchBar = (props: PatchBarProps) => {
  const { unsaved, text, onExport, onImport, onLink, mayReplace } = props;
  /** What became of the last link asked for. */
  const linked = grain('');
  /** Why the last file was not taken. */
  const refused = grain('');

  const read = async ({ target }: Event) => {
    if (!(target instanceof HTMLInputElement)) return;

    const [file] = target.files ?? [];
    if (!file) return;

    const content = await file.text();
    // So that choosing the same file again is a change again.
    target.value = '';
    if (await mayReplace()) refused.set((await onImport(content)) ?? '');
  };

  const copyLink = async () => {
    if (!onLink) return;

    const link = await onLink();
    try {
      await navigator.clipboard.writeText(link.url);
      linked.set(linkNotice(link));
    } catch {
      linked.set('The browser did not let the link be copied.');
    }
  };

  const title = derived(combined([props.title, unsaved]), ([name, changed]) =>
    changed ? `${name} •` : name,
  );

  return html`
    <div class="grid min-w-0 gap-2">
      <span class="text-panel-ink text-xs" data-part="patch-title">${title}</span>
      <div class="grid grid-cols-2 gap-2">
        <label class="tool relative flex items-center justify-center">
          Import…
          <input
            class="sr-only"
            type="file"
            accept=".json,application/json"
            data-part="import-patch"
            ${on('change', (event) => void read(event))}
          />
        </label>
        <button
          type="button"
          class="tool"
          data-part="export-patch"
          ${on('click', () => download(onExport()))}
        >
          Export
        </button>
      </div>
      <button
        type="button"
        class="tool"
        data-part="copy-link"
        hidden="${!onLink}"
        ${on('click', () => void copyLink())}
      >
        Copy link
      </button>
      <p class="text-muted text-xs" data-part="link-notice">${linked}</p>
      <p class="text-danger text-xs" data-part="patch-refused">${refused}</p>
      ${JsonView({ text })}
    </div>
  `;
};
