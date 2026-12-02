import { combined, derived, flattened, grain } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import { createModel, type Editor, type Part } from '@patchable/editor';
import { manifests } from '@patchable/nodes';
import { controlView } from '../control/control-view.js';
import type { ControlHost } from '../control/control-host.js';
import { previewHost } from '../catalog/preview-host.js';
import { DEFAULT_COLOR } from '../panel/default-color.js';
import { DEFAULT_FINISH } from '../panel/default-finish.js';
import { floating } from '../shared/floating.directive.js';
import { partGuide } from './part-guide.js';
import './node-card.css';

/** The middle of the patch of panel a part is shown on. */
const MIDDLE = grain({ x: 100, y: 48 });

/** Lit and filled, so that what shows something can be seen doing it. */
const shownHost: ControlHost = {
  ...previewHost,
  glow: () => grain(1),
  meter: () => ({ level: grain(0.7), text: grain(''), state: grain('ok') }),
  view: () => grain({ kind: 'text', text: '440 Hz' }),
};

/** The part itself, on a patch of panel in the module's colour and finish. */
const sample = (editor: Editor) => (part: Part) => {
  const spec = {
    id: 'Patchable:sample',
    name: 'sample',
    creator: 'Patchable',
    controls: [partGuide[part].sample],
    nodes: [],
    wires: [],
  };
  const control = createModel({ spec, manifests }).controls()[0]!;
  const color = flattened(derived(editor.model, (model) => model.color));
  const finish = flattened(derived(editor.model, (model) => model.finish));

  return html`
    <section
      class="bg-panel text-panel-ink relative isolate block h-24 overflow-hidden rounded-sm"
      data-color="${derived(color, (chosen) => chosen ?? DEFAULT_COLOR)}"
      data-finish="${derived(finish, (chosen) => chosen ?? DEFAULT_FINISH)}"
      data-sample="${part}"
      inert
    >
      ${controlView(control.kind, { control, at: MIDDLE, host: shownHost })}
    </section>
  `;
};

/**
 * What a panel part is, floating beside the list. The part is only drawn while
 * the card is open, so that the list holds nothing that looks like the panel's.
 */
export const PartCard = ({ editor, part }: { readonly editor: Editor; readonly part: Part }) => {
  const open = grain(false);
  const toggled = (event: Event) => {
    if (event instanceof ToggleEvent) open.set(event.newState === 'open');
  };
  const drawn = derived(combined([open]), ([is]): Part[] => (is ? [part] : []));
  const { title, description } = partGuide[part];

  return html`
    <span
      popover="manual"
      class="node-card"
      data-card="${part}"
      data-axis="aside"
      ${on('toggle', toggled)}
      ${floating}
    >
      <strong>${title}</strong>
      <span class="node-card-about">${description}</span>
      ${$each(drawn).$as(sample(editor))}
    </span>
  `;
};
