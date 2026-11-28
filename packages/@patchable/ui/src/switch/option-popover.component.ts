import { combined, derived, type Grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import { floating } from '../shared/floating.directive.js';
import { chosenOption } from './chosen-option.directive.js';
import '../shared/value-popover.css';

type OptionPopoverProps = {
  readonly options: Grain<string[]>;
  readonly labels: Grain<string[] | undefined>;
  readonly chosen: Grain<number>;
  readonly select: (index: number) => void;
  readonly part: string;
};

/**
 * The option a switch stands on, floating by it while it is pointed at or in use,
 * and picked from there. It goes inside what it belongs to.
 */
export const OptionPopover = ({ options, labels, chosen, select, part }: OptionPopoverProps) => {
  const names = derived(combined([options, labels]), ([all, given]) =>
    all.map((option, index) => given?.[index] ?? option),
  );

  return html`
    <label class="value-popover" popover="manual" ${floating}>
      <select class="value-select" data-part="${part}" ${chosenOption({ chosen, names, select })}>
        ${$each(names).$as((name) => html`<option>${name}</option>`)}
      </select>
    </label>
  `;
};
