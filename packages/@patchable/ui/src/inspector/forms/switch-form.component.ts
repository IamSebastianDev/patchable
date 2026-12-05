import { DialRow } from '../rows/dial-row.component.js';
import { CapRow } from '../rows/cap-row.component.js';
import { LightRow } from '../rows/light-row.component.js';
import { derived } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import { PickRow } from '../rows/pick-row.component.js';
import { Row } from '../rows/row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { controlSizes } from '../../layout/control-sizes.js';
import { TextRow } from '../rows/text-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

const list = (event: Event) => {
  if (!(event.target instanceof HTMLInputElement)) return [];
  return event.target.value.split(',').map((item) => item.trim());
};

/** Comma-separated values keep the enum and its optional panel labels editable. */
export const SwitchForm = ({
  model,
  control: { appearance, style, size, options, labels, default: initial, color, cap },
}: ControlFormProps<'switch'>) => {
  const values = derived(options, (all) => all.join(', '));
  const names = derived(labels, (all) => all?.join(', ') ?? '');
  return html`
    ${PickRow({ name: 'appearance', value: appearance, options: ['', 'slide', 'rocker', 'rotary', 'leds'], empty: 'toggle' })}
    <div hidden="${derived(appearance, (chosen) => chosen !== 'rotary')}">
      ${DialRow({ value: style })}
      ${NumberRow({ name: 'size', value: size, placeholder: controlSizes.knob })}
    </div>
    ${Row({ name: 'options', input: html`<input class="input" data-field="options" value="${values}" ${on('change', (event: Event) => options.set(list(event)))} />` })}
    ${Row({
      name: 'labels',
      input: html`<input
        class="input"
        data-field="labels"
        value="${names}"
        ${on('change', (event: Event) => {
          const items = list(event);
          labels.set(items.length === 1 && !items[0] ? undefined : items);
        })}
      />`,
    })}
    ${TextRow({ name: 'default', value: initial })} ${LightRow({ value: color, of: model.color })}
    ${CapRow({ value: cap, of: model.color })}
  `;
};
