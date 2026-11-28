import { html } from '@grainular/nord';
import type { ModuleModel } from '@patchable/editor';
import { DEFAULT_COLOR } from '../../panel/default-color.js';
import { ColorRow } from '../rows/color-row.component.js';
import { FinishRow } from '../rows/finish-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { TextRow } from '../rows/text-row.component.js';

export const ModuleForm = (model: ModuleModel) => {
  const { name, label, hp, category, description, color, finish, height } = model;

  return html`
    ${TextRow({ name: 'name', value: name })} ${TextRow({ name: 'label', value: label })}
    ${NumberRow({ name: 'hp', value: hp })}
    ${PickRow({ name: 'height', value: height, options: ['', '1u'], empty: 'full' })}
    ${TextRow({ name: 'category', value: category })}
    ${TextRow({ name: 'description', value: description })}
    ${ColorRow({ value: color, fallback: DEFAULT_COLOR })} ${FinishRow({ value: finish })}
  `;
};
