import { derived, grain, type Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { ControlModel, Editor, Layer, NodeModel, Selection } from '@patchable/editor';
import { Box, Lock, Trash2 } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import { EyeButton } from './eye-button.component.js';
import { layerIcons } from './layer-icons.js';
import { pinned } from './pinned.js';
import { sortable } from './sortable.directive.js';

export type LayerRowProps = {
  readonly editor: Editor;
  /** What is being dragged, shared by the rows of one side. */
  readonly held: { item: Layer | undefined };
};

/** A drop restacks, which must not move what is placed automatically. */
export const dragLayer = ({ editor }: LayerRowProps) => {
  return (moved: Layer, target: Layer) => pinned(editor, () => editor.reorder(moved, target))();
};

const controlName = (item: ControlModel): Grain<string> =>
  // A label is known by what it says.
  item.kind === 'label' ? derived(item.text, (text) => text) : derived(item.id, (id) => id);

const nodeName = (item: NodeModel) => derived(item.id, (id) => `${id} · ${item.type}`);

const faceOf = (item: Selection) =>
  'ports' in item
    ? { icon: Box, name: nodeName(item) }
    : { icon: layerIcons[item.kind], name: controlName(item) };

/** One part or node. A click chooses just it, whatever group it is in. */
export const LayerRow = (props: LayerRowProps & { readonly item: Selection }) => {
  const { editor, held, item } = props;
  const { chosen, select, toggle } = editor;
  const { icon, name } = faceOf(item);

  return html`
    <div class="flex gap-1">
      <button
        type="button"
        class="layer min-w-0 flex-1"
        data-layer="${item.id}"
        data-selected="${derived(chosen, (all) => all.includes(item))}"
        ${on('click', ({ shiftKey, metaKey, ctrlKey }: MouseEvent) =>
          (shiftKey || metaKey || ctrlKey ? toggle : select)(item),
        )}
        ${sortable<Layer>({ item, held, onMove: dragLayer(props) })}
      >
        ${Icon({ src: icon, size: 16 })}
        <span>${name}</span>
      </button>
      ${EyeButton({ editor, items: grain([item]) })}
      <button
        type="button"
        class="layer"
        title="Locked in place. Click to unlock."
        data-unlock="${item.id}"
        data-hidden="${derived(item.locked, (locked) => !locked)}"
        ${on('click', () => item.locked.set(undefined))}
      >
        ${Icon({ src: Lock, size: 16 })}
      </button>
      <button
        type="button"
        class="layer"
        title="Delete"
        data-remove="${item.id}"
        data-hidden="${derived(item.locked, Boolean)}"
        ${on('click', () => editor.remove([item]))}
      >
        ${Icon({ src: Trash2, size: 16 })}
      </button>
    </div>
  `;
};
