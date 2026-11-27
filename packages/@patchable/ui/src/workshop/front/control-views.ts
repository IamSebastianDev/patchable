import { combined, derived, grain } from '@grainular/grains';
import { createDirective, html, type ComponentFragment } from '@grainular/nord';
import type { ControlModel } from '@patchable/editor';
import { decalPaths } from '../../decal/decal-paths.js';
import { decalStyle } from '../../decal/decal-style.js';
import { Decal } from '../../decal/decal.component.js';
import { Picture } from '../../decal/picture.component.js';
import { Jack } from '../../jack/jack.component.js';
import { Knob } from '../../knob/knob.component.js';
import { Led } from '../../led/led.component.js';
import { Slider } from '../../slider/slider.component.js';
import type { ModelLayout } from '../../layout/layout-model.js';
import { positionStyle } from '../../layout/position-style.js';
import { controlSizes } from '../../layout/control-sizes.js';

type Kind = ControlModel['kind'];
type ModelBy = { [K in Kind]: Extract<ControlModel, { kind: K }> };

export type ViewProps<K extends Kind = Kind> = {
  readonly layout: ModelLayout;
  readonly control: ModelBy[K];
};

/** A control shows its label, or its id when it has none. */
const labelOf = ({ id, label }: ControlModel) =>
  derived(combined([id, label]), ([name, text]) => text || name);

const range =
  (draw: typeof Knob) =>
  ({ layout, control }: ViewProps<'knob' | 'slider'>) => {
    const { min, max, curve } = control;

    return draw({
      label: labelOf(control),
      value: control.default,
      range: derived(combined([min, max, curve]), ([low, high, bend]) => ({
        min: low,
        max: high,
        // An unset curve is held as `''` once it has been through a select.
        curve: bend || undefined,
      })),
      initial: control.default,
      style: positionStyle(layout.controlAt(control)),
      size: control.size,
    });
  };

/** A module on its own has nothing to be patched to, so its jacks do nothing. */
const inert = createDirective(() => undefined);

const jack = ({ layout, control }: ViewProps<'jack'>) =>
  Jack({
    label: labelOf(control),
    dir: control.dir(),
    module: 'draft',
    jack: control.id,
    style: positionStyle(layout.controlAt(control)),
    state: grain('idle'),
    behaviour: inert,
  });

const decal = ({ layout, control }: ViewProps<'decal'>) => {
  const { shape, size, turn, blend, color } = control;

  return Decal({
    path: derived(shape, (name) => decalPaths[name]),
    style: derived(
      combined([layout.controlAt(control), size, turn, blend]),
      ([at, side, angle, mix]) => decalStyle({ ...at, size: side, turn: angle, blend: mix }),
    ),
    color,
  });
};

const image = ({ layout, control }: ViewProps<'image'>) => {
  const { source, size, turn, blend } = control;

  return Picture({
    source,
    style: derived(
      combined([layout.controlAt(control), size, turn, blend]),
      ([at, side, angle, mix]) =>
        decalStyle({ ...at, size: side || controlSizes.image, turn: angle, blend: mix }),
    ),
  });
};

/** Shown lit, so that its colour can be judged. */
const led = ({ layout, control }: ViewProps<'led'>) =>
  Led({
    label: labelOf(control),
    glow: grain(1),
    color: control.color,
    style: positionStyle(layout.controlAt(control)),
    size: control.size,
  });

const blank = () => html``;

/** How each kind of control is drawn from its model. */
export const controlViews: { readonly [K in Kind]: (props: ViewProps<K>) => ComponentFragment } = {
  knob: range(Knob),
  slider: range(Slider),
  jack,
  switch: blank,
  button: blank,
  led,
  scope: blank,
  decal,
  image,
};
