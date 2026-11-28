import { derived, grain, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { nodeGroups, nodeGuide, type NodeType } from '@patchable/nodes';
import { NodeCard } from './node-card.component.js';
import '../workshop/workshop.component.css';

// In the order the guide introduces them; its keys are the node types there are.
// oxlint-disable-next-line typescript/no-unsafe-type-assertion
const types = Object.keys(nodeGuide) as NodeType[];

/** Whether every word looked for is somewhere in what is said of a node. */
const matches = (type: NodeType, sought: string) => {
  const { title, group, description } = nodeGuide[type];
  const said = `${type} ${title} ${group} ${description}`.toLowerCase();

  return sought
    .toLowerCase()
    .split(/\s+/)
    .every((word) => said.includes(word));
};

type EntryProps = {
  readonly type: NodeType;
  readonly sought: Grain<string>;
  readonly onInsert: (type: string) => void;
};

/** A button that adds a node, with a card about it while it is pointed at. */
const entry = ({ type, sought, onInsert }: EntryProps) => html`
  <button
    type="button"
    class="tool"
    data-part="insert-${type}"
    hidden="${derived(sought, (text) => !matches(type, text))}"
    ${on('click', () => onInsert(type))}
  >
    ${nodeGuide[type].title}${NodeCard(type)}
  </button>
`;

/** The nodes there are, by group, narrowed by what is searched for. */
export const NodePalette = ({ editor: { insert } }: { readonly editor: Editor }) => {
  const sought = grain('');
  const none = derived(sought, (text) => !types.some((type) => matches(type, text)));
  const search = (event: Event) => {
    if (event.target instanceof HTMLInputElement) sought.set(event.target.value.trim());
  };

  const group = (name: (typeof nodeGroups)[number]) => {
    const members = types.filter((type) => nodeGuide[type].group === name);

    return html`
      <details
        data-node-group="${name}"
        hidden="${derived(sought, (text) => !members.some((type) => matches(type, text)))}"
        open
      >
        <summary class="text-muted hover:text-panel-ink cursor-pointer py-1 text-xs select-none">
          ${name}
        </summary>
        <div class="grid grid-cols-2 gap-2 pt-1">
          ${members.map((type) => entry({ type, sought, onInsert: insert }))}
        </div>
      </details>
    `;
  };

  return html`
    <div class="grid gap-2">
      <input
        type="search"
        class="input"
        placeholder="Search parts"
        spellcheck="false"
        data-part="node-search"
        ${on('input', search)}
      />
      ${nodeGroups.map(group)}
      <p
        class="text-muted text-xs"
        data-part="node-none"
        hidden="${derived(none, (empty) => !empty)}"
      >
        No part matches.
      </p>
    </div>
  `;
};
