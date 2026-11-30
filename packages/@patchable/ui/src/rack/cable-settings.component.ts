import { combined, derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Cable, Color, Plug } from '@patchable/spec';
import { CableColorPicker } from '../cable/cable-color-picker.component.js';
import { CableOpacitySlider } from '../cable/cable-opacity-slider.component.js';
import '../workshop/workshop.component.css';

type CableSettingsProps = {
  /** The usual colour of the rack's cables. */
  readonly cableColor: Grain<Color>;
  /** How much is seen of the rack's cables. */
  readonly cableOpacity: Grain<number>;
  /** The cable that was clicked, if one is. */
  readonly picked: Grain<Cable | undefined>;
  readonly onCableColor: (color: Color) => void;
  readonly onRecolor: (cable: Cable, color: Color) => void;
  readonly onCableOpacity: (opacity: number) => void;
  /** Gives one cable an opacity of its own, or none. */
  readonly onDim: (cable: Cable, opacity?: number) => void;
  readonly onUnplug: (input: Plug) => void;
};

/** The usual colour and opacity, and below them those of whichever cable is picked. */
export const CableSettings = (props: CableSettingsProps) => {
  const { cableColor, picked, onCableColor, onRecolor, onUnplug } = props;
  const { cableOpacity, onCableOpacity, onDim } = props;
  const seen = derived(
    combined([picked, cableOpacity]),
    ([cable, usual]) => cable?.opacity ?? usual,
  );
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
        ${CableOpacitySlider({
          value: cableOpacity,
          onSet: onCableOpacity,
          onReset: () => onCableOpacity(1),
          part: 'usual-opacity',
          back: 'see them whole',
        })}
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
        ${CableOpacitySlider({
          value: seen,
          onSet: (opacity) => withPicked((cable) => onDim(cable, opacity)),
          onReset: () => withPicked((cable) => onDim(cable)),
          part: 'picked-opacity',
          back: 'be as the others',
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
