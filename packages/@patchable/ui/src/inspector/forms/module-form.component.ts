import { bind } from '@grainular/forms';
import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ModuleModel } from '@patchable/editor';
import { moduleCategories, type Finish } from '@patchable/spec';
import { DEFAULT_COLOR } from '../../panel/default-color.js';
import { listText } from '../list-text.js';
import { ColorRow } from '../rows/color-row.component.js';
import { FinishRow } from '../rows/finish-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';
import { NumberRow } from '../rows/number-row.component.js';
import { Row } from '../rows/row.component.js';
import { TextRow } from '../rows/text-row.component.js';

/** Finishes that keep their panel whatever the module's colour. */
const OWN_PANEL: ReadonlySet<Finish | undefined> = new Set<Finish>(['gilt', 'porcelain']);

export const ModuleForm = (model: ModuleModel) => {
  const { name, label, hp, category, creator, description, color, finish, height } = model;
  const tags = listText(model.tags);

  return html`
    ${TextRow({ name: 'name', value: name })} ${TextRow({ name: 'label', value: label })}
    ${NumberRow({ name: 'hp', value: hp })}
    ${PickRow({ name: 'height', value: height, options: ['', '1u'], empty: 'full' })}
    ${PickRow({ name: 'category', value: category, options: ['', ...moduleCategories] })}
    ${TextRow({ name: 'tags', value: tags })} ${TextRow({ name: 'creator', value: creator })}
    ${TextRow({ name: 'description', value: description })}
    ${Row({ name: 'quick reference (Markdown)', input: html`<textarea class="input min-h-32" data-field="manual" ${bind(model.manual, 'change')}></textarea>` })}
    <!-- A finish with its own panel has no colour to pick; what was picked is kept. -->
    <div
      data-hidden="${derived(finish, (chosen) => OWN_PANEL.has(chosen))}"
      class="data-[hidden=true]:hidden"
    >
      ${ColorRow({ value: color, fallback: DEFAULT_COLOR })}
    </div>
    ${FinishRow({ value: finish })}
  `;
};
