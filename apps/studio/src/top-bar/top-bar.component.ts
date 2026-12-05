import { combined, derived, grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { Icon, openDialog, valueFrom } from '@patchable/ui';
import '@patchable/ui/rail.css';
import { Camera, Circle, Power, Settings as Cog, Square, Volume2, VolumeX, X } from 'lucide';
import { router } from '../router.js';
import { editor } from '../state/editor.js';
import { patchFiles } from '../state/patch-files.js';
import { photoMode } from '../state/photo-mode.js';
import { preferences } from '../state/preferences.js';
import { rack } from '../state/rack.js';
import { themeChoice } from '../state/theme-choice.js';
import { letterShortcut } from './letter-shortcut.directive.js';
import { mediaKeys } from './media-keys.directive.js';
import { openWhile } from './open-while.directive.js';
import { settingsDialog } from './settings.dialog.js';
import { ThemePicker } from './theme-picker.component.js';
import './photo-mode.css';
import './top-bar.css';

// What the bar names is what is being worked on: the module in the workshop,
// and everywhere else the patch in the rack.
const inWorkshop = derived(router.state, ({ path }) => path === '/workshop');
const inRack = derived(router.state, ({ path }) => path !== '/workshop' && path !== '/modules');
const title = derived(
  combined([inWorkshop, patchFiles.title, editor.spec]),
  ([workshop, patch, { name }]) => (workshop ? name : patch),
);
const unsaved = derived(
  combined([inWorkshop, patchFiles.unsaved, editor.unsaved]),
  ([workshop, patch, module]) => (workshop ? module : patch),
);
// Switching on is what makes it heard, so that says it all.
const hint = derived(preferences.heard, (heard) => !heard);

/** What holds wherever you are: what is open, the power, how loud, and the settings. */
export const TopBar = () => {
  const { volume } = preferences;
  const { powered, hasSupply, recording, toggleAll, toggleRecording } = rack;
  // What the volume was before it was muted.
  const before = grain(1);

  const mute = () => {
    if (volume() === 0) return volume.set(before());

    before.set(volume());
    volume.set(0);
  };
  const turn = ({ target }: Event) => {
    if (target instanceof HTMLInputElement) volume.set(Number(target.value));
  };
  const togglePhotoMode = () => {
    if (inRack()) photoMode.toggle();
  };

  return html`
    <div
      class="flex min-w-0 flex-1 items-center justify-end gap-3 tracking-normal normal-case"
      ${letterShortcut('m', mute)}
      ${letterShortcut('n', themeChoice.toggleNight)}
      ${letterShortcut('c', togglePhotoMode)}
      ${mediaKeys({ powered, toggleAll })}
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
          ${on('click', toggleAll)}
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
          ${on('click', toggleRecording)}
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
        ${ThemePicker()}
        <button
          type="button"
          class="rail-button"
          title="Photo mode (C), C to show the interface again"
          data-part="photo-mode"
          disabled="${derived(inRack, (shown) => !shown)}"
          ${on('click', togglePhotoMode)}
        >
          ${Icon({ src: Camera })}
        </button>
        <button
          type="button"
          class="rail-button"
          title="Settings"
          data-part="settings"
          ${on('click', () => void openDialog(settingsDialog, { caption: 'Settings', props: undefined }))}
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
