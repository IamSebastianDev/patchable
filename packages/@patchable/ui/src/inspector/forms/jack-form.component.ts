import { LightRow } from '../rows/light-row.component.js';
import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { NutRow } from '../rows/nut-row.component.js';
import { PartRow } from '../rows/part-row.component.js';
import type { ControlFormProps } from './control-form-props.js';

/** The fallback input, or the next output fed while this output is unused. */
export const JackForm = ({ model, control }: ControlFormProps<'jack'>) => {
  const light = html`${NutRow({ value: control.style })}
  ${LightRow({ value: control.color, of: model.color })}`;
  const sources = derived(model.controls, (all) =>
    all.filter(
      (other) => other !== control && other.kind === 'jack' && other.dir() === control.dir(),
    ),
  );

  return html`${PartRow({ name: 'normal', value: control.normal, sources })} ${light}`;
};
