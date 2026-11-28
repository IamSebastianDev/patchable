import { html } from '@grainular/nord';
import { manifests, nodeGuide, type NodeType, portNames } from '@patchable/nodes';
import type { ManifestRegistry, PortType } from '@patchable/spec';
import { floating } from '../shared/floating.directive.js';
import './node-card.css';

const registry: ManifestRegistry = manifests;

type Ports = Readonly<Record<string, { readonly type: PortType }>>;

/** One side of a node: each port by name, with the colour of its wire. */
const column = (ports: Ports, names: Readonly<Record<string, string>>) => html`
  <ul class="node-card-ports">
    ${Object.entries(ports).map(
      ([port, { type }]) => html`<li data-type="${type}">${names[port] ?? port}</li>`,
    )}
  </ul>
`;

/**
 * What a node is, floating beside the list: its name, what it is for, and its
 * ports as the board will show them.
 */
export const NodeCard = (type: NodeType) => {
  const { inputs, outputs, code } = registry[type]!;
  const names = portNames(code?.default ?? '');
  const { title, description } = nodeGuide[type];

  return html`
    <span popover="manual" class="node-card" data-card="${type}" data-axis="aside" ${floating}>
      <strong>${title}</strong>
      <span class="node-card-about">${description}</span>
      <span class="node-card-chip">${column(inputs, names)} ${column(outputs, names)}</span>
    </span>
  `;
};
