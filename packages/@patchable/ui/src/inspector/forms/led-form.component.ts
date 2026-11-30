import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { colors, ledBehaviours } from '@patchable/spec';
import { THRESHOLD } from '../../led/brightness.js';
import { CheckRow } from '../rows/check-row.component.js';
import { ColorRow } from '../rows/color-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { PartRow } from '../rows/part-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import { RangeRow } from '../rows/range-row.component.js';
import type { ControlFormProps } from './control-form-props.js';
import { controlSizes } from '../../layout/control-sizes.js';
import { isStencil } from '../../stencil/is-stencil.js';

/** The empty choice stands for the first behaviour, which an LED has anyway. */
const [usual, ...others] = ledBehaviours;

export const LedForm = ({ model, control, quietly }: ControlFormProps<'led'>) => {
  const { behaviour, threshold, size, color, rounding, negative, behind, essential } = control;
  const shapes = derived(model.controls, (all) => all.filter(isStencil));

  return html`
    ${PartRow({ name: 'behind', value: behind, sources: shapes })}
    ${CheckRow({ name: 'essential', value: essential, label: 'always lit' })}
    ${PickRow({ name: 'behaviour', value: behaviour, options: ['', ...others], empty: usual })}
    ${PickRow({ name: 'below', value: negative, options: ['', ...colors], empty: 'signal' })}
    ${NumberRow({ name: 'threshold', value: threshold, placeholder: THRESHOLD })}
    ${NumberRow({ name: 'size', value: size, placeholder: controlSizes.led })}
    ${RangeRow({ name: 'rounding', value: rounding, min: 0, max: 100, quietly })}
    ${ColorRow({
      value: color,
      tone: 'bg-glow',
      unset: { title: 'LED red', fill: 'bg-led', of: model.color },
    })}
  `;
};
