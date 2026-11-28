import { combined, derived, grain, type Grain } from '@grainular/grains';
import { $each, html, type ComponentFragment } from '@grainular/nord';
import type { ControlModel } from '@patchable/editor';
import { decalPath } from '../decal/decal-path.js';
import { decalStyle } from '../decal/decal-style.js';
import { Decal } from '../decal/decal.component.js';
import { Picture } from '../decal/picture.component.js';
import { Display } from '../display/display.component.js';
import { Button } from '../button/button.component.js';
import { Jack } from '../jack/jack.component.js';
import { Knob } from '../knob/knob.component.js';
import { controlSizes } from '../layout/control-sizes.js';
import type { Point } from '../layout/point.js';
import { positionStyle } from '../layout/position-style.js';
import { Led } from '../led/led.component.js';
import { labelStyle } from '../label/label-style.js';
import { Meter } from '../meter/meter.component.js';
import { Label } from '../label/label.component.js';
import { LedGroup } from '../switch/led-group.component.js';
import { Screen } from '../screen/screen.component.js';
import { Slider } from '../slider/slider.component.js';
import { Switch } from '../switch/switch.component.js';
import { Rotary } from '../switch/rotary.component.js';
import type { ControlHost, ModelBy } from './control-host.js';
import { coloredBy } from './colored-by.js';

type Kind = ControlModel['kind'];

export type ViewProps<K extends Kind = Kind> = {
  readonly control: ModelBy[K];
  /** Where on the panel it sits. */
  readonly at: Grain<Point>;
  readonly host: ControlHost;
};

/** Knobs and sliders hold the same kind of value, and differ in how it is drawn. */
const range =
  (draw: typeof Knob) =>
  ({ control, at, host }: ViewProps<'knob' | 'slider'>) => {
    const { min, max, curve, size, format } = control;

    return draw({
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
      // A slider has no dial, and takes no notice.
      look: 'style' in control ? control.style : undefined,
    });
  };

const jack = ({ control, at, host }: ViewProps<'jack'>) =>
  Jack({
    dir: control.dir(),
    module: host.module,
    jack: control.id,
    style: positionStyle(at),
    ...host.jack(control),
  });

const led = ({ control, at, host }: ViewProps<'led'>) =>
  Led({
    glow: host.glow(control),
    color: control.color,
    style: positionStyle(at),
    size: control.size,
    rounding: control.rounding,
  });

const decal = ({ control, at }: ViewProps<'decal'>) => {
  const { shape, size, height, rounding, turn, blend, color } = control;

  return Decal({
    path: derived(combined([shape, size, height, rounding]), ([name, side, tall, round]) => {
      const width = side || controlSizes.decal;

      return decalPath({ shape: name, width, height: tall || width, rounding: round });
    }),
    style: derived(combined([at, size, height, turn, blend]), ([point, side, tall, angle, mix]) =>
      decalStyle({ ...point, size: side, height: tall, turn: angle, blend: mix }),
    ),
    color,
  });
};

const image = ({ control: { source, size, turn, blend }, at }: ViewProps<'image'>) =>
  Picture({
    source,
    style: derived(combined([at, size, turn, blend]), ([point, side, angle, mix]) =>
      decalStyle({ ...point, size: side || controlSizes.image, turn: angle, blend: mix }),
    ),
  });

const label = ({ control: { text, size, turn, color, plate }, at }: ViewProps<'label'>) =>
  Label({
    text,
    color,
    plate,
    style: derived(combined([at, size, turn]), ([point, height, angle]) =>
      labelStyle({ ...point, size: height, turn: angle }),
    ),
  });

const toggle = ({ control, at, host }: ViewProps<'switch'>) => {
  const handling = host.toggle(control);
  const style = positionStyle(at);
  const named = { ...handling, options: control.options, labels: control.labels, style };
  // What each appearance is drawn as; a toggle is what a switch is anyway.
  const drawn = {
    toggle: () => Switch({ ...handling, style }),
    rotary: () => Rotary({ ...named, look: control.style }),
    leds: () => LedGroup(named),
  };

  return html`${$each(derived(control.appearance, (appearance) => [appearance || 'toggle'])).$as(
    (appearance) => drawn[appearance](),
  )}`;
};

const button = ({ control, at, host }: ViewProps<'button'>) =>
  Button({ ...host.push(control), shape: control.shape, style: positionStyle(at) });

const display = ({ control, at, host }: ViewProps<'display'>) =>
  Display({ text: host.screen(control), size: control.size, style: positionStyle(at) });

const screen = ({ control, at, host }: ViewProps<'screen'>) =>
  Screen({
    frame: host.trace(control),
    style: positionStyle(at),
    size: control.size,
    height: control.height,
    color: control.color,
  });

const meter = ({ control, at, host }: ViewProps<'meter'>) =>
  Meter({
    ...host.meter(control),
    look: control.style,
    color: control.color,
    style: positionStyle(at),
  });

/** The cap of what has none. */
const capless = grain<undefined>(undefined);

/** Binds how a part is drawn, and draws it in its own colours. */
const inItsColors =
  <K extends 'knob' | 'slider' | 'jack' | 'switch' | 'button' | 'display' | 'screen'>(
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
  knob: inItsColors(range(Knob)),
  slider: inItsColors(range(Slider)),
  jack: inItsColors(jack),
  switch: inItsColors(toggle),
  meter,
  screen: inItsColors(screen),
  button: inItsColors(button),
  led,
  display: inItsColors(display),
  decal,
  image,
  label,
};
