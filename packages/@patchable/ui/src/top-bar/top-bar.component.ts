import { derived, grain, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { Power, Settings as Cog, Volume2, VolumeX } from 'lucide';
import { openDialog } from '../dialog/open-dialog.js';
import { Icon } from '../shared/icon.component.js';
import { type Settings, settingsDialog } from './settings.dialog.js';

type TopBarProps = Settings & {
  /** What is being worked on, and whether it has changes not saved. */
  readonly title: Grain<string>;
  readonly unsaved: Grain<boolean>;
  readonly powered: Grain<boolean>;
  readonly hasSupply: Grain<boolean>;
  /** One switch for every supply. */
  readonly onPower: () => void;
  /** From 0 to 1. */
  readonly volume: Grain<number>;
  readonly onVolume: (volume: number) => void;
  /** Whether to say that nothing sounds yet. */
  readonly hint: Grain<boolean>;
};

const button =
  'border-button-edge bg-button text-panel-ink hover:border-accent grid size-8 cursor-pointer place-items-center rounded-md border p-0 disabled:cursor-default disabled:opacity-40';

/** What holds wherever you are: what is open, the power, how loud, and the settings. */
export const TopBar = (props: TopBarProps) => {
  const { title, unsaved, powered, hasSupply, onPower, volume, onVolume, hint } = props;
  // What the volume was before it was muted.
  const before = grain(1);

  const mute = () => {
    if (volume() === 0) return onVolume(before());

    before.set(volume());
    onVolume(0);
  };
  const turn = ({ target }: Event) => {
    if (target instanceof HTMLInputElement) onVolume(Number(target.value));
  };

  return html`
    <div class="flex min-w-0 flex-1 items-center justify-end gap-3 normal-case tracking-normal">
      <span class="text-panel-ink mr-auto min-w-0 truncate pl-4" data-part="bar-title">
        ${title}
        <span
          class="text-accent"
          title="Not saved"
          data-part="bar-unsaved"
          hidden="${derived(unsaved, (changed) => !changed)}"
          >•</span
        >
      </span>
      <span class="text-accent" data-part="power-hint" hidden="${derived(hint, (shown) => !shown)}">
        Switch on to hear it →
      </span>
      <button
        type="button"
        class="${button} data-[on=true]:border-accent data-[on=true]:text-accent"
        title="Switch the whole rack on or off"
        data-part="master-power"
        data-on="${powered}"
        disabled="${derived(hasSupply, (has) => !has)}"
        ${on('click', onPower)}
      >
        ${Icon({ src: Power, size: 16 })}
      </button>
      <button type="button" class="${button}" title="Mute" data-part="mute" ${on('click', mute)}>
        <span class="grid" hidden="${derived(volume, (level) => level === 0)}">
          ${Icon({ src: Volume2, size: 16 })}
        </span>
        <span class="text-danger grid" hidden="${derived(volume, (level) => level > 0)}">
          ${Icon({ src: VolumeX, size: 16 })}
        </span>
      </button>
      <input
        type="range"
        class="accent-accent w-28 cursor-pointer"
        title="Volume"
        min="0"
        max="1"
        step="0.01"
        value="${volume}"
        data-part="volume"
        ${on('input', turn)}
      />
      <button
        type="button"
        class="${button}"
        title="Settings"
        data-part="settings"
        ${on('click', () => void openDialog(settingsDialog, { caption: 'Settings', props }))}
      >
        ${Icon({ src: Cog, size: 16 })}
      </button>
    </div>
  `;
};
