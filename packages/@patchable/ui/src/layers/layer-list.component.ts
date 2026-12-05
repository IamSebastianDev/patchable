import { combined, derived, flattened, type Grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import { blocksOf, type Editor, type Layer, type Selection } from '@patchable/editor';
import type { WorkshopProps } from '../workshop/workshop-props.js';
import { LayerGroup } from './layer-group.component.js';
import { LayerRow } from './layer-row.component.js';
import './layer-list.component.css';

type SideProps = {
  readonly editor: Editor;
  readonly title: string;
  readonly part: string;
  readonly parts: Grain<readonly Selection[]>;
  readonly hidden: Grain<boolean>;
};

/** The layers of one side, the one drawn on top first. */
const Side = ({ editor, title, part, parts, hidden }: SideProps) => {
  const held: { item: Layer | undefined } = { item: undefined };
  const layers = derived(parts, (all) =>
    blocksOf(all)
      .toReversed()
      .map((block): Layer => block[0]!.group() ?? block[0]!),
  );
  const membersOf = (layer: Layer) =>
    derived(parts, (all) => all.filter((item) => item.group() === layer).toReversed());

  const row = (layer: Layer) =>
    'id' in layer
      ? LayerRow({ editor, held, item: layer })
      : LayerGroup({ editor, held, group: layer, members: membersOf(layer) });

  return html`
    <div class="grid gap-1" data-layers="${part}" hidden="${hidden}">
      <span class="text-muted text-xs">${title}</span>
      ${$each(layers)
        .$as(row)
        .$empty(() => html`<span class="text-muted text-xs opacity-60">Nothing here.</span>`)}
    </div>
  `;
};

/** A list of whichever module is open, told again when anything changes its group. */
const regrouped = (list: Grain<Grain<readonly Selection[]>>) =>
  flattened(
    derived(list, (current) =>
      flattened(
        derived(current, (items) =>
          derived(combined(items.map(({ group }) => group)), () => items),
        ),
      ),
    ),
  );

/**
 * Everything the module is made of, for the side that shows: what is on the
 * panel, or the nodes behind it. A click selects, a drag restacks, and a drag
 * onto or out of a group moves a part in or out of it.
 */
export const LayerList = ({ editor }: WorkshopProps) => {
  const { model, side } = editor;
  const controls = derived(combined([model]), ([current]) => current.controls);
  const nodes = derived(combined([model]), ([current]) => current.nodes);

  return html`
    <div class="grid gap-4">
      ${Side({
        editor,
        title: 'On the panel',
        part: 'panel',
        hidden: derived(side, (facing) => facing !== 'front'),
        parts: regrouped(controls),
      })}
      ${Side({
        editor,
        title: 'Nodes',
        part: 'nodes',
        hidden: derived(side, (facing) => facing !== 'back'),
        parts: regrouped(nodes),
      })}
    </div>
  `;
};
