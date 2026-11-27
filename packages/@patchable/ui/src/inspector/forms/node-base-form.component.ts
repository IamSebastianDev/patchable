import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { NodeModel } from '@patchable/editor';
import type { ModelLayout } from '../../layout/layout-model.js';
import { NumberRow } from '../rows/number-row.component.js';
import { TextRow } from '../rows/text-row.component.js';

type NodeBaseFormProps = {
  readonly layout: ModelLayout;
  readonly node: NodeModel;
};

/** What every node has: a name and a place on the board. */
export const NodeBaseForm = ({ layout, node }: NodeBaseFormProps) => {
  const at = layout.nodeAt(node);

  return html`
    ${TextRow({ name: 'id', value: node.id })}
    ${NumberRow({ name: 'x', value: node.x, placeholder: derived(at, ({ x }) => String(x)) })}
    ${NumberRow({ name: 'y', value: node.y, placeholder: derived(at, ({ y }) => String(y)) })}
  `;
};
