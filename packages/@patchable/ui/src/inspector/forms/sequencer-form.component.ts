import { html } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import { sequencer, STEPS } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';

const settings = ['length', ...STEPS.map((step) => `step${step}` as const)] as const;

export const SequencerForm = ({ params }: NodeModel) => html`
  ${settings.map((name) =>
    NumberRow({ name, value: params[name]!, placeholder: sequencer.inputs[name].default }),
  )}
`;
