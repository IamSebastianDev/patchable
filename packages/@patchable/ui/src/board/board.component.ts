import { combined, derived, grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import {
  endRole,
  isWired,
  type Editor,
  type ModuleModel,
  type NodeModel,
  type WireModel,
  type WiredModel,
} from '@patchable/editor';
import type { ModelLayout } from '../layout/layout-model.js';
import { Guides } from '../snap/guides.component.js';
import type { Guides as Lines } from '../snap/snap.js';
import { Chip } from './chip.component.js';
import { createWiring } from './create-wiring.js';
import { Pad } from './pad.component.js';
import { Pin } from './pin.component.js';
import { tracePath } from './trace-path.js';
import { Wire } from './wire.component.js';

type BoardProps = {
  readonly editor: Editor;
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
};

/** The logic behind a panel: nodes, and the wires between them and the controls. */
export const Board = ({ editor, model, layout }: BoardProps) => {
  const guides = grain<Lines>({});
  const wiring = createWiring(model);

  const control = (item: WiredModel) => html`
    ${Pad({ editor, layout, control: item })} ${Pin({ end: item, name: item.id, layout, wiring })}
  `;

  const wire = ({ from, to }: WireModel) => {
    const path = derived(combined([layout.endAt(from), layout.endAt(to)]), ([a, b]) =>
      tracePath(a, b),
    );

    return Wire({ path, type: endRole(from).type });
  };

  const node = (item: NodeModel) => html`
    ${Chip({ editor, model, layout, node: item, guides })}
    ${Object.values(item.ports).map((port) =>
      Pin({ end: port, name: derived(item.id, (id) => `${id}.${port.name}`), layout, wiring }),
    )}
  `;

  // The wire in the hand is one more path, empty while there is none.
  const held = derived(wiring.drag, (drag) => {
    if (!drag) return '';

    const { anchor, over, pointer } = drag;
    const from = layout.endAt(anchor)();
    const loose = over ? layout.endAt(over)() : pointer;

    return endRole(anchor).role === 'source' ? tracePath(from, loose) : tracePath(loose, from);
  });

  const size = derived(
    layout.size,
    ({ width, height }) => `width: ${width}px; height: ${height}px`,
  );
  const edge = derived(layout.width, (width) => `width: ${width}px`);

  return html`
    <div class="bg-board relative select-none" data-board style="${size}">
      <div
        class="border-muted/40 absolute inset-y-0 left-0 border-r border-dashed"
        style="${edge}"
      ></div>
      ${$each(derived(model.controls, (all) => all.filter(isWired))).$as(control)}
      ${$each(model.wires).$as(wire)} ${$each(model.nodes).$as(node)} ${Wire({ path: held })}
      ${Guides({ guides })}
    </div>
  `;
};
