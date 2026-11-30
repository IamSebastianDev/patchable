import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { confirmDialog } from '../dialog/confirm.dialog.js';
import { createDialog } from '../dialog/create-dialog.js';
import { openDialog } from '../dialog/open-dialog.js';
import { checkedWhen } from '../shared/checked-when.directive.js';
import '../workshop/workshop.component.css';

export type Theme = 'dark' | 'light';

export type Settings = {
  readonly theme: Grain<Theme>;
  readonly onTheme: (theme: Theme) => void;
  /** Whether lights and motion that are only for show are left out, for speed. */
  readonly performanceMode: Grain<boolean>;
  readonly onPerformanceMode: (on: boolean) => void;
  /** Throws away everything kept here. */
  readonly onReset: () => void;
};

/** How the app looks, and what it keeps. */
export const settingsDialog = createDialog<Settings, true>((props) => {
  const { theme, onTheme, performanceMode, onPerformanceMode, onReset } = props;
  const check = ({ target }: Event) => {
    if (target instanceof HTMLInputElement) onPerformanceMode(target.checked);
  };
  const choice = (name: Theme) => html`
    <label class="tool choice relative flex items-center justify-center capitalize">
      <input
        class="sr-only"
        type="radio"
        name="theme"
        data-theme-choice="${name}"
        ${checkedWhen(derived(theme, (current) => current === name))}
        ${on('click', () => onTheme(name))}
      />
      ${name}
    </label>
  `;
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
      <span class="text-muted text-xs">Theme</span>
      <div class="grid grid-cols-2 gap-2">${choice('dark')} ${choice('light')}</div>
      <label class="border-line flex cursor-pointer items-center gap-2 border-t pt-4 text-xs">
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
    </div>
  `;
});
