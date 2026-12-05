import { combined, derived, flattened, grain, type Grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { GroupModel, Layer, Selection } from '@patchable/editor';
import { ChevronDown, Folder, Lock } from 'lucide';
import { Icon } from '../shared/icon.component.js';
import { EyeButton } from './eye-button.component.js';
import { dragLayer, LayerRow, type LayerRowProps } from './layer-row.component.js';
import { sortable } from './sortable.directive.js';

type LayerGroupProps = LayerRowProps & {
  readonly group: GroupModel;
  /** Its members, the one drawn on top first. */
  readonly members: Grain<readonly Selection[]>;
};

/**
 * A group among the layers, with its members under it. A click chooses all of
 * them, and what is dragged onto it joins.
 */
export const LayerGroup = (props: LayerGroupProps) => {
  const { editor, held, group, members } = props;
  const { chosen, chooseWhole, toggleAll } = editor;
  const folded = grain(false);

  const selected = derived(
    combined([chosen, members]),
    ([all, own]) => own.length > 0 && own.every((item) => all.includes(item)),
  );
  const locks = flattened(derived(members, (own) => combined(own.map(({ locked }) => locked))));
  const loose = derived(locks, (all) => !all.every(Boolean));

  const pickAll = ({ shiftKey, metaKey, ctrlKey }: MouseEvent) =>
    (shiftKey || metaKey || ctrlKey ? toggleAll : chooseWhole)(members());
  const unlock = () => members().forEach((item) => item.locked.set(undefined));

  return html`
    <div class="grid gap-1">
      <div class="flex gap-1">
        <button
          type="button"
          class="layer layer-fold"
          title="Show or hide what is in it"
          data-folded="${folded}"
          ${on('click', () => folded.update((now) => !now))}
        >
          ${Icon({ src: ChevronDown, size: 16 })}
        </button>
        <button
          type="button"
          class="layer min-w-0 flex-1"
          data-layer-group="${group.name}"
          data-selected="${selected}"
          ${on('click', pickAll)}
          ${sortable<Layer>({ item: group, held, onMove: dragLayer(props) })}
        >
          ${Icon({ src: Folder, size: 16 })}
          <span>${group.name}</span>
        </button>
        ${EyeButton({ editor, items: members })}
        <button
          type="button"
          class="layer"
          title="Locked in place. Click to unlock."
          data-empty="${loose}"
          ${on('click', unlock)}
        >
          ${Icon({ src: Lock, size: 16 })}
        </button>
      </div>
      <div class="layer-members grid gap-1 pl-4" data-folded="${folded}">
        ${$each(derived(members, (own) => [...own])).$as((item) =>
          LayerRow({ editor, held, item }),
        )}
      </div>
    </div>
  `;
};
