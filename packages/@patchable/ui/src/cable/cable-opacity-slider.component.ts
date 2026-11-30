import { derived, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { valueFrom } from '../shared/value-from.directive.js';

type SliderProps = {
  readonly value: Grain<number>;
  readonly onSet: (opacity: number) => void;
  /** What a double click does, where there is something to go back to. */
  readonly onReset: () => void;
  /** What the slider is found by. */
  readonly part: string;
  /** What a double click goes back to, in words. */
  readonly back: string;
};

/** How much of a cable is seen, from faint to all of it. */
export const CableOpacitySlider = ({ value, onSet, onReset, part, back }: SliderProps) => {
  const slide = ({ target }: Event) => {
    if (target instanceof HTMLInputElement) onSet(target.valueAsNumber);
  };

  return html`
    <label class="text-muted flex items-center gap-2 text-xs">
      Opacity
      <input
        type="range"
        class="accent-accent min-w-0 flex-1 cursor-pointer"
        title="Double click to ${back}"
        min="0.1"
        max="1"
        step="0.05"
        ${valueFrom(value)}
        data-part="${part}"
        ${on('input', slide)}
        ${on('dblclick', onReset)}
      />
      <output class="w-9 text-right"
        >${derived(value, (seen) => `${Math.round(seen * 100)}%`)}</output
      >
    </label>
  `;
};
