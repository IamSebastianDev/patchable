import { combined, derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Cable, Color, Plug } from '@patchable/spec';
import { CableColorPicker } from '../cable/cable-color-picker.component.js';
import '../workshop/workshop.component.css';

type CableSettingsProps = {
  /** The usual colour of the rack's cables. */
  readonly cableColor: Grain<Color>;
  /** The cable that was clicked, if one is. */
  readonly picked: Grain<Cable | undefined>;
  readonly onCableColor: (color: Color) => void;
  readonly onRecolor: (cable: Cable, color: Color) => void;
  readonly onUnplug: (input: Plug) => void;
};

/** The usual colour, and below it that of whichever cable is picked. */
export const CableSettings = (props: CableSettingsProps) => {
  const { cableColor, picked, onCableColor, onRecolor, onUnplug } = props;
  const own = derived(combined([picked, cableColor]), ([cable, usual]) => cable?.color ?? usual);
  const withPicked = (act: (cable: Cable) => void) => {
    const cable = picked();
    if (cable) act(cable);
  };

  return html`
    <div class="grid gap-3">
      <div class="grid gap-2" data-part="usual-cable">
        <span class="text-muted text-xs">Every cable, unless it says otherwise</span>
        ${CableColorPicker({ value: cableColor, onPick: onCableColor })}
      </div>
      <div
        class="border-line grid gap-2 border-t pt-3"
        data-part="picked-cable"
        hidden="${derived(picked, (cable) => !cable)}"
      >
        <span class="text-muted text-xs">The cable you picked</span>
        ${CableColorPicker({
          value: own,
          onPick: (color) => withPicked((cable) => onRecolor(cable, color)),
        })}
        <button
          type="button"
          class="tool"
          data-part="unplug"
          ${on('click', () => withPicked(({ to }) => onUnplug(to)))}
        >
          Unplug
        </button>
      </div>
    </div>
  `;
};
