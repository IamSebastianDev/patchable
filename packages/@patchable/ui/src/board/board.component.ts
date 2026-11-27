import { derived } from '@grainular/grains';
import { html } from '@grainular/nord';
import { rewire, type Editor } from '@patchable/editor';
import type { ModuleSpec } from '@patchable/spec';
import { layoutControls } from '../layout/layout-controls.js';
import { panelWidth } from '../layout/panel-size.js';
import { Chip } from './chip.component.js';
import { createWiring } from './create-wiring.js';
import { layoutBoard } from './layout-board.js';
import { Pad } from './pad.component.js';
import { Pin } from './pin.component.js';
import { tracePath } from './trace-path.js';
import { Wire } from './wire.component.js';

type BoardProps = {
  readonly editor: Editor;
  readonly spec: ModuleSpec;
};

/** The logic behind a panel: nodes, and the wires between them and the controls. */
export const Board = ({ editor, spec }: BoardProps) => {
  const { chips, pins, width, height } = layoutBoard(spec);
  const positions = layoutControls(spec);

  const wiring = createWiring({
    pins,
    wires: spec.wires,
    onRewire: (change) => editor.draft.edit(rewire(change)),
  });

  const traces = spec.wires.map(([from, to]) => {
    const a = wiring.pin(from)!;
    return { wire: `${from} ${to}`, type: a.type, path: tracePath(a, wiring.pin(to)!) };
  });

  const held = derived(wiring.drag, (drag) => {
    if (!drag) return '';

    const { anchor, over, pointer } = drag;
    const loose = over ?? pointer;
    return anchor.role === 'source' ? tracePath(anchor, loose) : tracePath(loose, anchor);
  });

  return html`
    <div
      class="bg-board relative select-none"
      data-board
      style="width: ${width}px; height: ${height}px"
    >
      <div
        class="border-muted/40 absolute inset-y-0 left-0 border-r border-dashed"
        style="width: ${panelWidth(spec.hp)}px"
      ></div>
      ${spec.controls.map((control) => Pad({ editor, control, at: positions.get(control.id)! }))}
      ${traces.map(({ path, type }) => Wire({ path, type }))}
      ${chips.map((chip) => Chip({ editor, pins, ...chip }))}
      ${pins.map((pin) => Pin({ pin, wiring }))} ${Wire({ path: held })}
    </div>
  `;
};
