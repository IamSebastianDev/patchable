import type { Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { checkedWhen } from '../shared/checked-when.directive.js';

type PowerSettingsProps = {
  readonly autowire: Grain<boolean>;
  readonly onAutowire: (on: boolean) => void;
};

/** Whether the rack plugs its modules in by itself. */
export const PowerSettings = ({ autowire, onAutowire }: PowerSettingsProps) => {
  const change = ({ target }: Event) => {
    if (target instanceof HTMLInputElement) onAutowire(target.checked);
  };

  return html`
    <div class="grid gap-2">
      <label class="text-panel-ink flex cursor-pointer items-center gap-2 text-xs">
        <input
          class="accent-accent size-4 cursor-pointer"
          type="checkbox"
          data-part="autowire"
          ${checkedWhen(autowire)}
          ${on('change', change)}
        />
        Auto-wire new modules
      </label>
      <p class="text-muted text-xs">Look behind the case to move power cables by hand.</p>
    </div>
  `;
};
