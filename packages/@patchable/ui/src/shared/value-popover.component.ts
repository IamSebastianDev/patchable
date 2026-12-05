import type { Grain, WritableGrain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ValueFormat } from '@patchable/spec';
import type { ControlRange } from '@patchable/spec';
import { floating } from './floating.directive.js';
import { ControlHint } from './control-hint.component.js';
import { typedValue } from './typed-value.directive.js';
import './value-popover.css';

type ValuePopoverProps = {
  readonly name: Grain<string>;
  readonly value: WritableGrain<number>;
  readonly range: Grain<ControlRange>;
  readonly format: Grain<ValueFormat | undefined>;
  readonly part: string;
  readonly description?: Grain<string | undefined>;
};

/**
 * The value of a control, floating by it while it is pointed at or in use, and
 * typed over to set it. It goes inside what it belongs to.
 */
export const ValuePopover = ({
  name,
  value,
  range,
  format,
  part,
  description,
}: ValuePopoverProps) => html`
  <label class="value-popover" popover="manual" ${floating}>
    <span class="sr-only">${name}</span>
    ${description ? ControlHint({ name, description }) : ''}
    <input
      class="value-input"
      type="text"
      inputmode="decimal"
      data-part="${part}"
      ${typedValue({ value, range, format })}
    />
  </label>
`;
