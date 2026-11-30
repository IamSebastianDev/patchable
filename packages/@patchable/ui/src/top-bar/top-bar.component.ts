import { derived, grain, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { Circle, Power, Settings as Cog, Square, Volume2, VolumeX, X } from 'lucide';
import { openDialog } from '../dialog/open-dialog.js';
import { Icon } from '../shared/icon.component.js';
import { valueFrom } from '../shared/value-from.directive.js';
import { letterShortcut } from './letter-shortcut.directive.js';
import { openWhile } from './open-while.directive.js';
import { type Settings, settingsDialog } from './settings.dialog.js';
import { type Theme, ThemePicker } from './theme-picker.component.js';
import '../sidebar/sidebar.component.css';
import './top-bar.css';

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
  /** Whether the rack is being recorded, which it can only be while powered. */
  readonly recording: Grain<boolean>;
  readonly onRecord: () => void;
  /** Whether to say that nothing sounds yet. */
  readonly hint: Grain<boolean>;
  readonly theme: Grain<Theme>;
  readonly onTheme: (theme: Theme) => void;
  /** Into the night, and out of it again to what was there before. */
  readonly onNight: () => void;
};

/** What holds wherever you are: what is open, the power, how loud, and the settings. */
export const TopBar = (props: TopBarProps) => {
  const { title, unsaved, powered, hasSupply, onPower, volume, onVolume, hint } = props;
  const { recording, onRecord, theme, onTheme, onNight } = props;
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
    <div
      class="flex min-w-0 flex-1 items-center justify-end gap-3 tracking-normal normal-case"
      ${letterShortcut('m', mute)}
      ${letterShortcut('n', onNight)}
    >
      <!-- Ruled off, muted and slanted: a name, not one more way to somewhere. -->
      <span
        class="text-muted border-line mr-auto flex min-w-0 items-center gap-1.5 border-l py-1 pl-4"
        data-part="bar-title"
      >
        <span class="truncate pr-0.5 italic">${title}</span>
        <span
          class="text-accent"
          title="Not saved"
          data-part="bar-unsaved"
          hidden="${derived(unsaved, (changed) => !changed)}"
          >•</span
        >
      </span>
      <!-- The size of the rail's buttons, the last of them right above it. -->
      <div class="flex gap-1">
        <button
          type="button"
          class="rail-button power-button"
          title="Switch the whole rack on or off"
          data-part="master-power"
          data-shown="${powered}"
          disabled="${derived(hasSupply, (has) => !has)}"
          ${on('click', onPower)}
        >
          ${Icon({ src: Power })}
        </button>
        <button
          type="button"
          class="rail-button data-[recording=true]:text-danger!"
          title="Record the rack to a file, while it is switched on"
          data-part="record"
          data-recording="${recording}"
          disabled="${derived(powered, (live) => !live)}"
          ${on('click', onRecord)}
        >
          <span class="grid" hidden="${recording}">${Icon({ src: Circle })}</span>
          <span class="grid" hidden="${derived(recording, (runs) => !runs)}">
            ${Icon({ src: Square })}
          </span>
        </button>
        <button
          type="button"
          class="rail-button data-[muted=true]:text-danger!"
          title="Mute (M)"
          data-part="mute"
          data-muted="${derived(volume, (level) => level === 0)}"
          ${on('click', mute)}
        >
          ${Icon({ src: VolumeX })}
        </button>
        <button
          type="button"
          class="rail-button volume-button"
          title="Volume"
          data-part="volume-open"
          popovertarget="volume"
        >
          ${Icon({ src: Volume2 })}
        </button>
        ${ThemePicker({ theme, onTheme })}
        <button
          type="button"
          class="rail-button"
          title="Settings"
          data-part="settings"
          ${on('click', () => void openDialog(settingsDialog, { caption: 'Settings', props }))}
        >
          ${Icon({ src: Cog })}
        </button>
      </div>
      <!-- Open until the rack has been heard, or it is closed here. -->
      <div
        id="power-hint"
        class="power-hint"
        popover="manual"
        data-part="power-hint"
        ${openWhile(hint)}
      >
        Switch on to hear it
        <button
          type="button"
          class="rail-button p-1!"
          title="Close"
          data-part="power-hint-close"
          popovertarget="power-hint"
          popovertargetaction="hide"
        >
          ${Icon({ src: X, size: 16 })}
        </button>
      </div>
      <!-- Opened, closed and light dismissed by the browser itself. -->
      <div id="volume" class="volume-popover" popover>
        <input
          type="range"
          class="accent-accent w-40 cursor-pointer"
          title="Volume"
          min="0"
          max="1"
          step="0.01"
          ${valueFrom(volume)}
          data-part="volume"
          ${on('input', turn)}
        />
      </div>
    </div>
  `;
};
