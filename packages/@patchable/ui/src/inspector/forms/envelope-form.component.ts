import { html } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import { envelope } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';

const settings = ['attack', 'decay', 'sustain', 'release'] as const;

export const EnvelopeForm = ({ params }: NodeModel) => html`
  ${settings.map((name) =>
    NumberRow({ name, value: params[name]!, placeholder: envelope.inputs[name].default }),
  )}
`;
