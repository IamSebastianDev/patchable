import type { Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { confirmDialog } from '../dialog/confirm.dialog.js';
import { createDialog } from '../dialog/create-dialog.js';
import { openDialog } from '../dialog/open-dialog.js';
import { checkedWhen } from '../shared/checked-when.directive.js';
import '../workshop/workshop.component.css';

export type Settings = {
  /** Whether lights and motion that are only for show are left out, for speed. */
  readonly performanceMode: Grain<boolean>;
  readonly onPerformanceMode: (on: boolean) => void;
  /** Throws away everything kept here. */
  readonly onReset: () => void;
  /** The version of the app that is running, to trace a problem by. */
  readonly version: string;
  readonly docsUrl: string;
  readonly moduleGuideUrl?: string;
  readonly legalUrl?: string;
  readonly privacyUrl?: string;
};

/** How hard the app works, and what it keeps. */
export const settingsDialog = createDialog<Settings, true>((props) => {
  const { performanceMode, onPerformanceMode, onReset, version } = props;
  const { docsUrl, moduleGuideUrl, legalUrl, privacyUrl } = props;
  const check = ({ target }: Event) => {
    if (target instanceof HTMLInputElement) onPerformanceMode(target.checked);
  };
  const reset = async () => {
    const sure = await openDialog(confirmDialog, {
      caption: 'Reset data',
      props: {
        message:
          'Delete every saved module and patch, and these settings? It cannot be brought back.',
        action: 'Delete all',
      },
    });
    if (sure) onReset();
  };

  return html`
    <div class="grid gap-4">
      <label class="flex cursor-pointer items-center gap-2 text-xs">
        <input
          class="accent-accent size-4 cursor-pointer"
          type="checkbox"
          data-part="performance-mode"
          ${checkedWhen(performanceMode)}
          ${on('change', check)}
        />
        Performance mode
      </label>
      <span class="text-muted text-xs">
        For large racks: lights that only follow a signal stay dark, and animations are off. The
        sound stays the same.
      </span>
      <span class="text-muted border-line border-t pt-4 text-xs">
        Everything is kept in this browser only.
      </span>
      <button
        type="button"
        class="tool"
        data-danger="true"
        data-part="reset-data"
        ${on('click', () => void reset())}
      >
        Reset data…
      </button>
      <footer class="text-muted flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs">
        <a
          class="text-panel-ink hover:text-accent underline underline-offset-2"
          href="${docsUrl}"
          target="_blank"
          rel="noopener"
          title="Open the docs in a new tab"
          >Docs</a
        >
        <span data-part="version">Version ${version}</span>
        <a
          class="text-panel-ink hover:text-accent underline underline-offset-2"
          href="${moduleGuideUrl}"
          hidden="${!moduleGuideUrl}"
          target="_blank"
          rel="noopener"
          title="Open the module guide in a new tab"
          >Create a module</a
        >
        <a
          class="text-panel-ink hover:text-accent underline underline-offset-2"
          href="${legalUrl}"
          hidden="${!legalUrl}"
          target="_blank"
          rel="noopener"
          >Legal notice (Impressum)</a
        >
        <a
          class="text-panel-ink hover:text-accent underline underline-offset-2"
          href="${privacyUrl}"
          hidden="${!privacyUrl}"
          target="_blank"
          rel="noopener"
          >Privacy</a
        >
        <a
          class="text-panel-ink hover:text-accent underline underline-offset-2"
          href="https://docs.nordjs.dev"
          target="_blank"
          rel="noopener"
          >Built with Nørd</a
        >
      </footer>
    </div>
  `;
});
