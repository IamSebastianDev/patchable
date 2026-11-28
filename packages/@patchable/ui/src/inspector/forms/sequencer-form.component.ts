import { html } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import { SCALES, sequencer } from '@patchable/nodes';
import { NumberRow } from '../rows/number-row.component.js';
import { PickRow } from '../rows/pick-row.component.js';

const settings = Object.entries(sequencer.inputs).flatMap(([name, port]) =>
  port.type === 'value' ? [{ name, port }] : [],
);

export const SequencerForm = ({ params }: NodeModel) => html`
  ${PickRow({ name: 'scale', value: params['scale']!, options: ['', ...SCALES], empty: 'default' })}
  ${settings.map(({ name, port }) =>
    NumberRow({ name, value: params[name]!, placeholder: port.default }),
  )}
`;
