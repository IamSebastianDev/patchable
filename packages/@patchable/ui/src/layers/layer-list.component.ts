import { combined, derived, flattened, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import {
  isWired,
  type ControlModel,
  type Editor,
  type NodeModel,
  type Selection,
} from '@patchable/editor';
import { Box, Lock, type IconNode } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import type { WorkshopProps } from '../workshop/workshop-props.js';
import { layerIcons } from './layer-icons.js';
import { pinPlaces } from './pin-places.js';
import { sortable } from './sortable.directive.js';
import './layer-list.component.css';

type Row = {
  readonly item: Selection;
  readonly icon: IconNode;
  readonly name: Grain<string>;
};

/** Behind the hardware, whatever their place in the list. */
const isBehind = ({ kind }: ControlModel) => kind === 'decal' || kind === 'image';

const controlRow = (item: ControlModel): Row => ({
  item,
  icon: layerIcons[item.kind],
  // A label is known by what it says.
  name: item.kind === 'label' ? derived(item.text, (text) => text) : derived(item.id, (id) => id),
});

const nodeRow = (item: NodeModel): Row => ({
  item,
  icon: Box,
  name: derived(item.id, (id) => `${id} · ${item.type}`),
});

type GroupProps = {
  readonly editor: Editor;
  readonly title: string;
  readonly part: string;
  readonly rows: Grain<readonly Row[]>;
  readonly hidden: Grain<boolean>;
};

/** Rows that can swap places, the one drawn on top first. */
const Group = ({ editor, title, part, rows, hidden }: GroupProps) => {
  const { chosen, select, toggle, model, reorder } = editor;
  const held: { item: Selection | undefined } = { item: undefined };

  const move = (item: Selection, target: Selection) => {
    // Only what has an automatic place can be moved by changing the order.
    if ('ports' in item || isWired(item)) pinPlaces(model());
    reorder(item, target);
  };

  const row = ({ item, icon, name }: Row) => html`
    <div class="flex gap-1">
      <button
        type="button"
        class="layer min-w-0 flex-1"
        data-layer="${item.id}"
        data-selected="${derived(chosen, (all) => all.includes(item))}"
        ${on('click', ({ shiftKey, metaKey, ctrlKey }: MouseEvent) =>
          (shiftKey || metaKey || ctrlKey ? toggle : select)(item),
        )}
        ${sortable({ item, held, onMove: move })}
      >
        ${Icon({ src: icon, size: 16 })}
        <span>${name}</span>
      </button>
      <button
        type="button"
        class="layer"
        title="Locked in place. Click to unlock."
        data-unlock="${item.id}"
        hidden="${derived(item.locked, (locked) => !locked)}"
        ${on('click', () => item.locked.set(undefined))}
      >
        ${Icon({ src: Lock, size: 16 })}
      </button>
    </div>
  `;

  return html`
    <div class="grid gap-1" data-layers="${part}" hidden="${hidden}">
      <span class="text-muted text-xs">${title}</span>
      ${$each(derived(rows, (all) => [...all]))
        .$as(row)
        .$empty(() => html`<span class="text-muted text-xs opacity-60">Nothing here.</span>`)}
    </div>
  `;
};

/** The rows of a list of whichever module is open, the one drawn on top first. */
const topFirst = <T>(list: Grain<Grain<readonly T[]>>, rows: (items: readonly T[]) => Row[]) =>
  flattened(derived(list, (current) => derived(current, (items) => rows(items.toReversed()))));

/**
 * Everything the module is made of, for the side that shows: what is on the
 * panel, or the nodes behind it. A click selects, a drag restacks.
 */
export const LayerList = ({ editor }: WorkshopProps) => {
  const { model, side } = editor;
  const controls = derived(combined([model]), ([current]) => current.controls);
  const nodes = derived(combined([model]), ([current]) => current.nodes);

  const front = derived(side, (facing) => facing !== 'front');
  const back = derived(side, (facing) => facing !== 'back');

  return html`
    <div class="grid gap-4">
      ${Group({
        editor,
        title: 'On the panel',
        part: 'panel',
        hidden: front,
        rows: topFirst(controls, (all) => all.filter((item) => !isBehind(item)).map(controlRow)),
      })}
      ${Group({
        editor,
        title: 'Printed behind',
        part: 'behind',
        hidden: front,
        rows: topFirst(controls, (all) => all.filter(isBehind).map(controlRow)),
      })}
      ${Group({
        editor,
        title: 'Nodes',
        part: 'nodes',
        hidden: back,
        rows: topFirst(nodes, (all) => all.map(nodeRow)),
      })}
    </div>
  `;
};
