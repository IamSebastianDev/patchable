import { form } from '@grainular/forms';
import { grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import { updateControl } from '@patchable/editor';
import type { Control } from '@patchable/spec';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import { syncForm } from '../sync-form.js';
import { isNumber } from '../validators/is-number.js';
import type { ControlFormProps } from './control-form-props.js';

type Range = Extract<Control, { kind: 'knob' | 'slider' }>;
type Curve = NonNullable<Range['curve']>;

const curves: Curve[] = ['linear', 'exp', 'square'];

/** What knobs and sliders have besides: the range of values they cover. */
export const RangeForm = ({ editor, id, current }: ControlFormProps) => {
  const read = () => {
    const control = current();
    if (control?.kind !== 'knob' && control?.kind !== 'slider') return undefined;

    const { min, max, default: initial, curve = 'linear' } = control;
    return {
      min: min as number | null,
      max: max as number | null,
      default: initial as number | null,
      curve,
    };
  };

  const { controls, set, validate } = form(read()!, (schema) => {
    isNumber(schema.min, { message: 'Enter a number.' });
    isNumber(schema.max, { message: 'Enter a number.' });
    isNumber(schema.default, { message: 'Enter a number.' });
  });

  const change = (patch: Partial<Pick<Range, 'min' | 'max' | 'default' | 'curve'>>) =>
    editor.draft.edit(
      updateControl({
        id,
        change: (control) =>
          control.kind === 'knob' || control.kind === 'slider' ? { ...control, ...patch } : control,
      }),
    );

  const synced = syncForm({
    editor,
    read,
    controls,
    set,
    validate,
    write: {
      min: (min) => change({ min: min! }),
      max: (max) => change({ max: max! }),
      default: (initial) => change({ default: initial! }),
      curve: (curve) => change({ curve }),
    },
  });

  return html`
    <div class="grid gap-2" ${synced}>
      ${NumberRow({ name: 'min', control: controls.min })}
      ${NumberRow({ name: 'max', control: controls.max })}
      ${NumberRow({ name: 'default', control: controls.default })}
      ${PickRow({ name: 'curve', control: controls.curve, options: grain<string[]>(curves) })}
    </div>
  `;
};
