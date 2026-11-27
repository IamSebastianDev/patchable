import { html } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import { limiter } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';

const settings = ['threshold', 'release'] as const;

export const LimiterForm = ({ params }: NodeModel) => html`
  ${settings.map((name) =>
    NumberRow({ name, value: params[name]!, placeholder: limiter.inputs[name].default }),
  )}
`;
