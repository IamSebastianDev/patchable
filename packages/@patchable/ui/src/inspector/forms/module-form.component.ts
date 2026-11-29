import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ModuleModel } from '@patchable/editor';
import { DEFAULT_COLOR } from '../../panel/default-color.js';
import { listText } from '../list-text.js';
import { ColorRow } from '../rows/color-row.component.js';
import { FinishRow } from '../rows/finish-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { TextRow } from '../rows/text-row.component.js';

export const ModuleForm = (model: ModuleModel) => {
  const { name, label, hp, category, creator, description, color, finish, height } = model;
  const tags = listText(model.tags);

  return html`
    ${TextRow({ name: 'name', value: name })} ${TextRow({ name: 'label', value: label })}
    ${NumberRow({ name: 'hp', value: hp })}
    ${PickRow({ name: 'height', value: height, options: ['', '1u'], empty: 'full' })}
    ${TextRow({ name: 'category', value: category })} ${TextRow({ name: 'tags', value: tags })}
    ${TextRow({ name: 'creator', value: creator })}
    ${TextRow({ name: 'description', value: description })}
    <!-- Gilt is black and gold, so it has no colour to pick; what was picked is kept. -->
    <div hidden="${derived(finish, (chosen) => chosen === 'gilt')}">
      ${ColorRow({ value: color, fallback: DEFAULT_COLOR })}
    </div>
    ${FinishRow({ value: finish })}
  `;
};
