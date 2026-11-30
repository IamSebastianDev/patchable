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
};

/** How hard the app works, and what it keeps. */
export const settingsDialog = createDialog<Settings, true>((props) => {
  const { performanceMode, onPerformanceMode, onReset, version } = props;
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
      <span class="text-muted text-center text-xs" data-part="version">Version ${version}</span>
    </div>
  `;
});
