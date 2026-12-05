import { combined, derived, grain, type Grain } from '@grainular/grains';
import { $each, html, type ComponentFragment } from '@grainular/nord';
import type { ControlModel } from '@patchable/editor';
import { decalPath } from '../decal/decal-path.js';
import { decalStyle } from '../decal/decal-style.js';
import { decalWear } from '../decal/decal-wear.js';
import { Decal } from '../decal/decal.component.js';
import { Picture } from '../decal/picture.component.js';
import { Display } from '../display/display.component.js';
import { Button } from '../button/button.component.js';
import { Jack } from '../jack/jack.component.js';
import { Knob } from '../knob/knob.component.js';
import { Line } from '../line/line.component.js';
import { controlSizes } from '../layout/control-sizes.js';
import type { Point } from '../layout/point.js';
import { positionStyle } from '../layout/position-style.js';
import { Led } from '../led/led.component.js';
import { labelStyle } from '../label/label-style.js';
import { Meter } from '../meter/meter.component.js';
import { Label } from '../label/label.component.js';
import { LedGroup } from '../switch/led-group.component.js';
import { Slider } from '../slider/slider.component.js';
import { Socket } from '../socket/socket.component.js';
import { Switch } from '../switch/switch.component.js';
import { Rotary } from '../switch/rotary.component.js';
import { Rocker } from '../switch/rocker.component.js';
import { Slide } from '../switch/slide.component.js';
import type { ControlHost, ModelBy } from './control-host.js';
import { Stencil } from '../stencil/stencil.component.js';
import type { StencilModel } from '../stencil/is-stencil.js';
import { coloredBy } from './colored-by.js';

type Kind = ControlModel['kind'];

export type ViewProps<K extends Kind = Kind> = {
  readonly control: ModelBy[K];
  /** Where on the panel it sits. */
  readonly at: Grain<Point>;
  readonly host: ControlHost;
};

const controlName = ({ name, id }: Pick<ModelBy['knob'], 'name' | 'id'>) =>
  derived(
    combined([name, id]),
    ([label, fallback]) => label?.trim() || fallback.replaceAll(/[_-]+/g, ' '),
  );

/** Knobs and sliders hold the same kind of value, and differ in how it is drawn. */
const ranged = ({ control, at, host }: ViewProps<'knob' | 'slider'>) => {
  const { min, max, curve, size, format } = control;

  return {
    name: controlName(control),
    value: host.value(control),
    range: derived(combined([min, max, curve, format]), ([low, high, bend, shown]) => ({
      min: low,
      max: high,
      // An unset choice is held as `''` once it has been through a select.
      curve: bend || undefined,
      whole: shown === 'whole',
    })),
    initial: control.default,
    style: positionStyle(at),
    size,
    format,
  };
};

const knob = (props: ViewProps<'knob'>) =>
  Knob({
    ...ranged(props),
    id: props.control.id,
    description: props.control.description,
    look: props.control.style,
  });

const slider = (props: ViewProps<'slider'>) =>
  Slider({ ...ranged(props), look: props.control.style, lamp: props.host.lamp?.(props.control) });

const jack = ({ control, at, host }: ViewProps<'jack'>) =>
  Jack({
    dir: control.dir(),
    name: controlName(control),
    module: host.module,
    jack: control.id,
    style: positionStyle(at),
    look: control.style,
    ...host.jack(control),
  });

const led = ({ control, at, host }: ViewProps<'led'>) =>
  host.inside?.(control)
    ? html``
    : Led({
        negative: control.negative,
        glow: host.glow(control),
        color: control.color,
        // Behind printing it is seen only through that.
        hidden: derived(control.behind, Boolean),
        style: positionStyle(at),
        size: control.size,
        rounding: control.rounding,
      });

const decal = ({ control, at }: ViewProps<'decal'>) => {
  const { shape, size, height, rounding, turn, blend, color, sticker } = control;

  return Decal({
    path: derived(combined([shape, size, height, rounding]), ([name, side, tall, round]) => {
      const width = side || controlSizes.decal;

      return decalPath({ shape: name, width, height: tall || width, rounding: round });
    }),
    style: derived(combined([at, size, height, turn, blend]), ([point, side, tall, angle, mix]) =>
      decalStyle({ ...point, size: side, height: tall, turn: angle, blend: mix }),
    ),
    color,
    sticker,
    wear: derived(shape, (name) => decalWear.has(name)),
  });
};

const image = ({ control: { source, size, turn, blend, sticker }, at }: ViewProps<'image'>) =>
  Picture({
    source,
    sticker,
    style: derived(combined([at, size, turn, blend]), ([point, side, angle, mix]) =>
      decalStyle({ ...point, size: side || controlSizes.image, turn: angle, blend: mix }),
    ),
  });

const label = ({ control, at }: ViewProps<'label'>) => {
  const { text, size, turn, color, plate, style: look } = control;

  return Label({
    text,
    color,
    plate,
    look,
    style: derived(combined([at, size, turn, look]), ([point, height, angle, stuck]) =>
      labelStyle({ ...point, size: height, turn: angle, look: stuck }),
    ),
  });
};

const line = ({ control, at }: ViewProps<'line'>) => {
  const { d, width, dashed, dotted, filled, color } = control;

  return Line({ d, width, dashed, dotted, filled, color, style: positionStyle(at) });
};

const socket = ({ control: { type, turn, color }, at }: ViewProps<'socket'>) =>
  Socket({
    type,
    color,
    style: derived(
      combined([positionStyle(at), turn]),
      ([placed, angle]) => `${placed}; rotate: ${angle || 0}deg`,
    ),
  });

const toggle = ({ control, at, host }: ViewProps<'switch'>) => {
  const handling = host.toggle(control);
  const style = positionStyle(at);
  const name = controlName(control);
  const named = { ...handling, options: control.options, labels: control.labels, style };
  // What each appearance is drawn as; a toggle is what a switch is anyway.
  const drawn = {
    toggle: () => Switch({ ...handling, style, name }),
    slide: () => Slide({ ...handling, style, name }),
    rocker: () => Rocker({ ...handling, style, name }),
    rotary: () => Rotary({ ...named, name, look: control.style, size: control.size }),
    leds: () => LedGroup(named),
  };

  return html`${$each(derived(control.appearance, (appearance) => [appearance || 'toggle'])).$as(
    (appearance) => drawn[appearance](),
  )}`;
};

const button = ({ control, at, host }: ViewProps<'button'>) =>
  Button({
    ...host.push(control),
    name: controlName(control),
    description: control.description,
    lamp: host.lamp?.(control),
    shape: control.shape,
    size: control.size,
    style: positionStyle(at),
  });

const display = ({ control, at, host }: ViewProps<'display'>) =>
  Display({
    view: host.view(control),
    onChoose: (item, value) => host.choose?.(control, item, value),
    onOffer: (item, file) => host.offer?.(control, item, file),
    size: control.size,
    height: control.height,
    look: control.style,
    style: positionStyle(at),
  });

const meter = ({ control, at, host }: ViewProps<'meter'>) =>
  Meter({
    ...host.meter(control),
    look: control.style,
    color: control.color,
    style: positionStyle(at),
  });

/** Printing, and what shines through it where LEDs are behind. */
const lit =
  <K extends StencilModel['kind']>(draw: (props: ViewProps<K>) => ComponentFragment) =>
  (props: ViewProps<K>) => {
    const behind = props.host.stencil?.(props.control);

    return html`${draw(props)} ${behind ? Stencil(behind) : ''}`;
  };

/** The cap of what has none. */
const capless = grain<undefined>(undefined);

/** Binds how a part is drawn, and draws it in its own colours. */
const inItsColors =
  <K extends 'knob' | 'slider' | 'jack' | 'switch' | 'button' | 'display'>(
    draw: (props: ViewProps<K>) => ComponentFragment,
  ) =>
  (props: ViewProps<K>) =>
    coloredBy({
      color: props.control.color,
      cap: 'cap' in props.control ? props.control.cap : capless,
      view: draw(props),
    });

/**
 * How each kind of control is drawn, wherever its panel is. The type asks for
 * every kind, so a new one cannot be forgotten.
 */
export const controlViews: { readonly [K in Kind]: (props: ViewProps<K>) => ComponentFragment } = {
  knob: inItsColors(knob),
  slider: inItsColors(slider),
  jack: inItsColors(jack),
  switch: inItsColors(toggle),
  meter,
  button: inItsColors(button),
  led,
  display: inItsColors(display),
  decal: lit(decal),
  image: lit(image),
  label,
  line: lit(line),
  socket,
};
