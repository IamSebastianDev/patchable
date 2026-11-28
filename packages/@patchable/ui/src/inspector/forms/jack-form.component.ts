import { LightRow } from '../rows/light-row.component.js';
import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { NutRow } from '../rows/nut-row.component.js';
import { PartRow } from '../rows/part-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/** What input jacks have besides: where they listen while nothing is patched. */
export const JackForm = ({ model, control }: ControlFormProps<'jack'>) => {
  const light = html`${NutRow({ value: control.style })}
  ${LightRow({ value: control.color, of: model.color })}`;
  // Only an input can be normalled.
  if (control.dir() !== 'in') return light;

  const sources = derived(model.controls, (all) =>
    all.filter((other) => other !== control && other.kind === 'jack' && other.dir() === 'in'),
  );

  return html`${PartRow({ name: 'normal', value: control.normal, sources })} ${light}`;
};
