import { derived, grain } from '@grainular/grains';
import { html, type ComponentFragment } from '@grainular/nord';
import type { Control as ControlSpec } from '@patchable/spec';
import type { Patching } from '../cable/create-patching.js';
import { decalPaths } from '../decal/decal-paths.js';
import { decalStyle } from '../decal/decal-style.js';
import { Decal } from '../decal/decal.component.js';
import { Picture } from '../decal/picture.component.js';
import { cableState } from '../jack/cable-state.js';
import { Jack } from '../jack/jack.component.js';
import { patchable } from '../jack/patchable.directive.js';
import { Knob } from '../knob/knob.component.js';
import { brightness } from '../led/brightness.js';
import { Led } from '../led/led.component.js';
import { Slider } from '../slider/slider.component.js';
import type { RackModule } from './rack-module.js';
import { controlSizes } from '../layout/control-sizes.js';

type Kind = ControlSpec['kind'];

/** The spec of each kind of control. */
type SpecOf = { [K in Kind]: Extract<ControlSpec, { kind: K }> };

export type ControlProps<K extends Kind = Kind> = {
  readonly control: SpecOf[K];
  readonly module: RackModule;
  readonly patching: Patching;
  readonly x: number;
  readonly y: number;
};

const at = (x: number, y: number) => `left: ${x}px; top: ${y}px`;
/** The same, for what also takes a grain while a module is being designed. */
const placed = (x: number, y: number) => grain(at(x, y));

/** Knobs and sliders hold the same kind of value, and differ in how it is drawn. */
const range =
  (draw: typeof Knob) =>
  ({ control, module, x, y }: ControlProps<'knob' | 'slider'>) => {
    const { id, label = id, min, max, curve, default: initial, size } = control;

    return draw({
      label,
      value: module.values[id]!,
      range: grain({ min, max, curve }),
      initial: () => initial,
      style: placed(x, y),
      size: grain(size),
    });
  };

const jack = ({
  control: { id, label = id, dir },
  module,
  patching,
  x,
  y,
}: ControlProps<'jack'>) => {
  const plug = { module: module.id, jack: id };

  return Jack({
    label,
    dir,
    module: module.id,
    jack: id,
    style: at(x, y),
    state: cableState({ patching, plug }),
    behaviour: patchable({ patching, plug }),
  });
};

const decal = ({ control, x, y }: ControlProps<'decal'>) => {
  const { shape, size, turn, blend, color } = control;

  return Decal({
    path: decalPaths[shape],
    style: decalStyle({ x, y, size, turn, blend }),
    color: grain(color),
  });
};

const image = ({ control, x, y }: ControlProps<'image'>) => {
  const { source, size = controlSizes.image, turn, blend } = control;

  return Picture({ source, style: decalStyle({ x, y, size, turn, blend }) });
};

const led = ({ control, module, x, y }: ControlProps<'led'>) => {
  const { id, label = id, behaviour, threshold, color, size } = control;

  return Led({
    label,
    glow: derived(module.levels[id]!, (level) => brightness({ level, behaviour, threshold })),
    color: grain(color),
    style: placed(x, y),
    size: grain(size),
  });
};

/** Kinds the rack cannot play yet are left blank. */
const blank = () => html``;

/**
 * Which component draws which kind of control. The type asks for every kind, so
 * a new one cannot be forgotten.
 */
export const controlComponents: {
  readonly [K in Kind]: (props: ControlProps<K>) => ComponentFragment;
} = {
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
