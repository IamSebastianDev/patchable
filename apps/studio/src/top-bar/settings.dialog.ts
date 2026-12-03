import type { WritableGrain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { checkedWhen, confirmDialog, createDialog, openDialog } from '@patchable/ui';
import '@patchable/ui/tool.css';
import { version } from '../../package.json';
import { siteUrl } from '../site-url.js';
import { preferences } from '../state/preferences.js';
import { resetData } from '../state/reset-data.js';

/** Throws everything away, once that is confirmed. */
const reset = async () => {
  const sure = await openDialog(confirmDialog, {
    caption: 'Reset data',
    props: {
      message:
        'Delete every saved module and patch, and these settings? It cannot be brought back.',
      action: 'Delete all',
    },
  });
  if (sure) await resetData();
};

/** Each checkbox writes only the preference it represents. */
const check =
  (setting: WritableGrain<boolean>) =>
  ({ target }: Event) => {
    if (target instanceof HTMLInputElement) setting.set(target.checked);
  };

/** How hard the app works, and what it keeps. */
export const settingsDialog = createDialog<undefined, true>(() => {
  const { performanceMode, tooltips, hoverOverlays } = preferences;
  return html`
    <div class="grid gap-4">
      <label class="flex cursor-pointer items-center gap-2 text-xs">
        <input
          class="accent-accent size-4 cursor-pointer"
          type="checkbox"
          data-part="performance-mode"
          ${checkedWhen(performanceMode)}
          ${on('change', check(performanceMode))}
        />
        Performance mode
      </label>
      <span class="text-muted text-xs">
        For large racks: lights that only follow a signal stay dark, and animations are off. The
        sound stays the same.
      </span>
      <label class="flex cursor-pointer items-center gap-2 text-xs">
        <input
          class="accent-accent size-4 cursor-pointer"
          type="checkbox"
          data-part="tooltips"
          ${checkedWhen(tooltips)}
          ${on('change', check(tooltips))}
        />
        Show tooltips
      </label>
      <span class="text-muted text-xs">
        Button and knob text and values, and the signal inspector. Value editing stays available
        with keyboard focus.
      </span>
      <label class="flex cursor-pointer items-center gap-2 text-xs">
        <input
          class="accent-accent size-4 cursor-pointer"
          type="checkbox"
          data-part="hover-overlays"
          ${checkedWhen(hoverOverlays)}
          ${on('change', check(hoverOverlays))}
        />
        Show hover overlays
      </label>
      <span class="text-muted text-xs">
        Highlight related cables and modules under the pointer.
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
          href="${siteUrl}/docs"
          target="_blank"
          rel="noopener"
          title="Open the docs in a new tab"
          >Docs</a
        >
        <span data-part="version">Version ${version} · ${BUILD_COMMIT}</span>
        <a
          class="text-panel-ink hover:text-accent underline underline-offset-2"
          href="${siteUrl}/docs/first-module"
          target="_blank"
          rel="noopener"
          title="Open the module guide in a new tab"
          >Create a module</a
        >
        <a
          class="text-panel-ink hover:text-accent underline underline-offset-2"
          href="${siteUrl}/legal"
          target="_blank"
          rel="noopener"
          >Legal notice (Impressum)</a
        >
        <a
          class="text-panel-ink hover:text-accent underline underline-offset-2"
          href="${siteUrl}/privacy"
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
