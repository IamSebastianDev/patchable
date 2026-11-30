import { combined, derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Cable } from '@patchable/spec';
import { CableColorPicker } from '../cable/cable-color-picker.component.js';
import { CableOpacitySlider } from '../cable/cable-opacity-slider.component.js';
import type { EditedRack } from './edited-rack.js';
import '../workshop/workshop.component.css';

type CableSettingsProps = {
  readonly rack: Pick<
    EditedRack,
    | 'cableColor'
    | 'cableOpacity'
    | 'setCableColor'
    | 'setCableOpacity'
    | 'recolor'
    | 'dim'
    | 'unplug'
  >;
  /** The cable that was clicked, if one is. */
  readonly picked: Grain<Cable | undefined>;
};

/** The usual colour and opacity, and below them those of whichever cable is picked. */
export const CableSettings = ({ rack, picked }: CableSettingsProps) => {
  const { cableColor, setCableColor, recolor, unplug } = rack;
  const { cableOpacity, setCableOpacity, dim } = rack;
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
        ${CableColorPicker({ value: cableColor, onPick: setCableColor })}
        ${CableOpacitySlider({
          value: cableOpacity,
          onSet: setCableOpacity,
          onReset: () => setCableOpacity(1),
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
          onPick: (color) => withPicked((cable) => recolor(cable, color)),
        })}
        ${CableOpacitySlider({
          value: seen,
          onSet: (opacity) => withPicked((cable) => dim(cable, opacity)),
          onReset: () => withPicked((cable) => dim(cable)),
          part: 'picked-opacity',
          back: 'be as the others',
        })}
        <button
          type="button"
          class="tool"
          data-part="unplug"
          ${on('click', () => withPicked(({ to }) => unplug(to)))}
        >
          Unplug
        </button>
      </div>
    </div>
  `;
};
