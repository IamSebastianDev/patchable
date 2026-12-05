import { combined, derived, grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import {
  endRole,
  isWired,
  type Editor,
  type EndModel,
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
import { litWires } from './lit-wires.js';
import { tracePath } from './trace-path.js';
import { Wire } from './wire.component.js';

type BoardProps = {
  readonly editor: Editor;
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
};

const unseen = (end: EndModel, hidden: ReadonlySet<unknown>) =>
  'node' in end && hidden.has(end.node);

/** The logic behind a panel: nodes, and the wires between them and the controls. */
export const Board = ({ editor, model, layout }: BoardProps) => {
  const guides = grain<Lines>({});
  const wiring = createWiring(model);

  // What the pointer is on, which the other wires give way to. A wire in the
  // hand has the pins to show, so nothing steps back for it.
  const spot = grain<EndModel | WireModel | undefined>(undefined);
  const lit = derived(combined([spot, model.wires, wiring.drag]), ([at, wires, drag]) =>
    drag ? [] : litWires(at, wires),
  );
  const pointing = (at: EndModel | WireModel) => (over: boolean) => spot.set(over ? at : undefined);

  const control = (item: WiredModel) => html`
    ${Pad({ editor, layout, control: item })}
    ${Pin({ end: item, name: item.id, layout, wiring, onPoint: pointing(item) })}
  `;

  const wire = (drawn: WireModel) => {
    const { from, to } = drawn;
    const path = derived(combined([layout.endAt(from), layout.endAt(to)]), ([a, b]) =>
      tracePath(a, b),
    );

    return Wire({
      path,
      type: endRole(from).type,
      faded: derived(lit, (current) => current.length > 0 && !current.includes(drawn)),
      onPoint: pointing(drawn),
    });
  };

  const node = (item: NodeModel) => html`
    ${Chip({ editor, model, layout, node: item, guides })}
    ${Object.values(item.ports).map((port) =>
      Pin({
        end: port,
        name: derived(item.id, (id) => `${id}.${port.name}`),
        layout,
        wiring,
        onPoint: pointing(port),
      }),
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

  // A hidden node takes its wires out of sight with it.
  const nodes = derived(combined([model.nodes, editor.hidden]), ([all, hidden]) =>
    all.filter((item) => !hidden.has(item)),
  );
  const wires = derived(combined([model.wires, editor.hidden]), ([all, hidden]) =>
    all.filter(({ from, to }) => !unseen(from, hidden) && !unseen(to, hidden)),
  );

  const size = derived(
    layout.size,
    ({ width, height }) => `width: ${width}px; height: ${height}px`,
  );
  const edge = derived(layout.width, (width) => `width: ${width}px`);

  return html`
    <div class="bg-board relative select-none" data-board style="${size}">
      <div
        class="border-muted/40 pointer-events-none absolute inset-y-0 left-0 border-r border-dashed"
        style="${edge}"
      ></div>
      <!-- Wires lie under the pins, which are not to be covered by their reach. -->
      ${$each(wires).$as(wire)}
      ${$each(derived(model.controls, (all) => all.filter(isWired))).$as(control)}
      ${$each(nodes).$as(node)} ${Wire({ path: held })} ${Guides({ guides })}
    </div>
  `;
};
