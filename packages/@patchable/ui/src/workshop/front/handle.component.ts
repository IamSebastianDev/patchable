import { combined, derived, type WritableGrain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ControlModel, Editor, ModuleModel } from '@patchable/editor';
import { decalStyle } from '../../decal/decal-style.js';
import { IMAGE_SIZE } from '../../decal/image-size.js';
import type { ModelLayout } from '../../layout/layout-model.js';
import { PANEL_HEIGHT } from '../../layout/panel-size.js';
import type { Point } from '../../layout/point.js';
import { positionStyle } from '../../layout/position-style.js';
import { controlLines } from '../../snap/control-lines.js';
import type { Guides } from '../../snap/snap.js';
import { createDragging } from '../create-dragging.js';
import { movable } from '../movable.directive.js';

type HandleProps = {
  readonly editor: Editor;
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
  readonly control: ControlModel;
  readonly guides: WritableGrain<Guides>;
};

/** How much room each kind takes up, around the point it is placed by. */
const boxes: Readonly<Record<ControlModel['kind'], string>> = {
  knob: 'h-21 w-14 -translate-y-7',
  slider: 'h-21 w-14 -translate-y-7',
  jack: 'size-9 -translate-y-1/2',
  switch: 'size-9 -translate-y-1/2',
  button: 'size-9 -translate-y-1/2',
  led: 'size-5 -translate-y-1/2',
  scope: 'size-9 -translate-y-1/2',
  // As big as what is printed, which is a style, and behind the other handles as
  // it is behind the other controls.
  decal: '-z-10 -translate-y-1/2',
  image: '-z-10 -translate-y-1/2',
};

const clamp = (value: number, size: number) => Math.min(size, Math.max(0, value));

/**
 * Lies over a control, so that pressing it selects and drags instead of turning
 * or patching.
 */
export const Handle = ({ editor, model, layout, control, guides }: HandleProps) => {
  const { selection, select } = editor;
  const at = layout.controlAt(control);

  const lines = () =>
    controlLines({
      at: at(),
      others: model
        .controls()
        .filter((other) => other !== control)
        .map((other) => layout.controlAt(other)()),
      panel: { width: layout.width(), height: PANEL_HEIGHT },
    });

  // A control stays on its panel.
  const within = ({ x, y }: Point) => ({
    x: clamp(x, layout.width()),
    y: clamp(y, PANEL_HEIGHT),
  });

  const dragging = createDragging({
    editor,
    item: control,
    at,
    lines,
    within,
    guides,
    onGrab: () => select(control),
  });

  const style =
    control.kind === 'decal' || control.kind === 'image'
      ? derived(combined([at, control.size]), ([point, size]) =>
          decalStyle({ ...point, size: size || (control.kind === 'image' ? IMAGE_SIZE : size) }),
        )
      : positionStyle(at);

  return html`
    <div
      class="data-[selected=true]:border-accent hover:bg-accent/10 absolute -translate-x-1/2 cursor-move touch-none rounded-md border border-dashed border-transparent ${
        boxes[control.kind]
      }"
      data-handle="${control.id}"
      data-selected="${derived(selection, (current) => current === control)}"
      style="${style}"
      ${movable(dragging)}
    ></div>
  `;
};
