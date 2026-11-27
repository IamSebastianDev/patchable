import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import '../workshop/workshop.component.css';

type PowerSettingsProps = {
  readonly autowire: Grain<boolean>;
  readonly onAutowire: (on: boolean) => void;
};

/** Whether the rack plugs its modules in by itself. */
export const PowerSettings = ({ autowire, onAutowire }: PowerSettingsProps) => html`
  <div class="grid gap-2">
    <button
      type="button"
      class="tool"
      data-part="autowire"
      data-on="${autowire}"
      ${on('click', () => onAutowire(!autowire()))}
    >
      ${derived(autowire, (auto) => (auto ? 'Auto-wire: on' : 'Auto-wire: off'))}
    </button>
    <p class="text-muted text-xs">Look behind the case to move power cables by hand.</p>
  </div>
`;
