import { combined, derived, grain, type WritableGrain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { ControlModel, Editor, ModuleModel } from '@patchable/editor';
import type { ModelLayout } from '../../layout/layout-model.js';
import type { Point } from '../../layout/point.js';
import { positionStyle } from '../../layout/position-style.js';
import { gridStep } from '../../snap/grid-step.js';
import { controlLines } from '../../snap/control-lines.js';
import type { Guides } from '../../snap/snap.js';
import { createDragging } from '../create-dragging.js';
import { labelSize } from '../../label/label-size.js';
import { placeOf } from '../../layout/place-of.js';
import { movable } from '../movable.directive.js';
import { handleStyle } from './handle-style.js';
import { isResizable } from './is-resizable.js';

type HandleProps = {
  readonly editor: Editor;
  readonly model: ModuleModel;
  readonly layout: ModelLayout;
  readonly control: ControlModel;
  readonly guides: WritableGrain<Guides>;
};

/** How much room each kind takes up, around the point it is placed by. */
const boxes: Readonly<Record<ControlModel['kind'], string>> = {
  // As big as the knob and its lettering, which is a style.
  knob: '',
  slider: '',
  jack: 'size-9 -translate-y-1/2',
  switch:
    'h-10 w-8 -translate-y-1/2 data-[look=rotary]:size-12 data-[look=leds]:h-24 data-[look=leds]:w-12',
  // A ring takes less height than a column.
  meter:
    'h-20 w-8 -translate-y-1/2 data-[look=circular]:size-12 data-[look=readout]:h-24 data-[look=readout]:w-12',
  button: 'size-9 -translate-y-1/2',
  display: '-translate-y-1/2',
  led: '-translate-y-1/2',
  // Small, so above whatever else it lies near.
  label: 'z-1 -translate-y-1/2',
  // As big as what is printed, which is a style, and behind the other handles as
  // it is behind the other controls.
  decal: '-z-10 -translate-y-1/2',
  image: '-z-10 -translate-y-1/2',
  // Where it starts from, which is what is moved.
  line: 'size-3 -translate-y-1/2',
  // As big as its type of socket, and turned with it.
  socket: [
    '-translate-y-1/2',
    'data-[look=audio]:size-12',
    'data-[look=phones]:size-8',
    'data-[look=rca]:size-9',
    'data-[look=xlr]:h-23 data-[look=xlr]:w-20',
    'data-[look=combo]:h-23 data-[look=combo]:w-20',
    'data-[look=midi]:h-14 data-[look=midi]:w-19',
    'data-[look=usb-c]:h-5 data-[look=usb-c]:w-9',
    'data-[look=usb-b]:size-11',
    'data-[look=sd]:h-4 data-[look=sd]:w-22',
    'data-[look=microsd]:h-4 data-[look=microsd]:w-12',
    'data-[look=dc]:size-10',
  ].join(' '),
};

/** What sets the size of a box that has no number for it. */
const lookOf = (control: ControlModel) => {
  if (control.kind === 'meter') return control.style;
  if (control.kind === 'switch') return control.appearance;
  return control.kind === 'socket' ? control.type : '';
};

/** The height of what cannot be stretched. */
const unset = grain<number | undefined>(undefined);

const clamp = (value: number, size: number) => Math.min(size, Math.max(0, value));

/**
 * Lies over a control, so that pressing it selects and drags instead of turning
 * or patching.
 */
export const Handle = ({ editor, model, layout, control, guides }: HandleProps) => {
  const { chosen } = editor;
  const at = layout.controlAt(control);

  const lines = () =>
    controlLines({
      at: at(),
      others: model
        .controls()
        .filter((other) => other !== control)
        .map((other) => layout.controlAt(other)()),
      panel: { width: layout.width(), height: layout.height() },
      grid: editor.grid.shown() ? gridStep(editor.grid.step()) : undefined,
    });

  // A control stays on its panel.
  const within = ({ x, y }: Point) => ({
    x: clamp(x, layout.width()),
    y: clamp(y, layout.height()),
  });

  const dragging = createDragging({
    editor,
    item: control,
    at,
    placeOf: placeOf(layout),
    lines,
    within,
    guides,
  });

  // Handles whose box follows a size are styled; the rest have it as classes.
  const text = control.kind === 'label' ? control.text : grain('');
  const turned =
    control.kind === 'socket'
      ? derived(
          combined([positionStyle(at), control.turn]),
          ([placed, angle]) => `${placed}; rotate: ${angle || 0}deg`,
        )
      : positionStyle(at);
  const look = control.kind === 'label' ? control.style : grain(undefined);
  const style = isResizable(control)
    ? derived(
        combined([at, control.size, 'height' in control ? control.height : unset, text, look]),
        ([point, size, height, written, stuck]) =>
          handleStyle({
            control,
            point,
            size,
            height,
            letters: written.length,
            fallback: control.kind === 'label' ? labelSize(stuck) : undefined,
          }),
      )
    : turned;

  return html`
    <div
      class="data-[selected=true]:border-accent hover:bg-accent/10 data-[locked=true]:cursor-default absolute -translate-x-1/2 cursor-move touch-none rounded-md border border-dashed border-transparent ${
        boxes[control.kind]
      }"
      data-handle="${control.id}"
      data-look="${lookOf(control)}"
      data-selected="${derived(chosen, (all) => all.includes(control))}"
      data-locked="${derived(control.locked, Boolean)}"
      style="${style}"
      ${movable(dragging)}
    ></div>
  `;
};
