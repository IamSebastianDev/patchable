import { html, type ComponentFragment } from '@grainular/nord';
import type { Control as ControlSpec } from '@patchable/spec';
import type { Patching } from '../cable/create-patching.js';
import { Jack } from '../jack/jack.component.js';
import { Knob } from '../knob/knob.component.js';
import type { RackModule } from './rack-module.js';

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

/** Knobs and sliders hold the same kind of value, and are both drawn as knobs. */
const rangeKnob = ({ control, module, x, y }: ControlProps<'knob' | 'slider'>) => {
  const { id, label = id, min, max, curve, default: initial } = control;

  return Knob({ label, value: module.values[id]!, min, max, curve, initial, x, y });
};

const jack = ({ control: { id, label = id, dir }, module, patching, x, y }: ControlProps<'jack'>) =>
  Jack({ label, dir, plug: { module: module.id, jack: id }, patching, x, y });

/** Kinds the rack cannot play yet are left blank. */
const blank = () => html``;

/**
 * Which component draws which kind of control. The type asks for every kind, so
 * a new one cannot be forgotten.
 */
export const controlComponents: {
  readonly [K in Kind]: (props: ControlProps<K>) => ComponentFragment;
} = {
  knob: rangeKnob,
  slider: rangeKnob,
  jack,
  switch: blank,
  button: blank,
  led: blank,
  scope: blank,
};
