import type { Control, ModuleSpec } from '@patchable/spec';
import { renameControl } from '../transform/rename-control.js';
import { updateControl } from '../transform/update-control.js';
import type { Field } from './field.js';
import { parseNumber } from './parse-number.js';

type Position = {
  readonly x: number;
  readonly y: number;
};

/** The spec of each kind of control. */
type SpecOf = { [K in Control['kind']]: Extract<Control, { kind: K }> };

type Options<K extends Control['kind']> = {
  readonly control: SpecOf[K];
  readonly spec: ModuleSpec;
};

/** Builds the fields that every control has, and the means to add more. */
const fieldsOf = (control: Control) => {
  const { id } = control;
  const change = (next: (current: Control) => Control) => updateControl({ id, change: next });

  const number = (name: 'min' | 'max' | 'default' | 'x' | 'y', value?: number): Field => ({
    name,
    value: value === undefined ? '' : String(value),
    write: (text: string) => {
      const parsed = parseNumber(text);

      return parsed === undefined
        ? (spec: ModuleSpec) => spec
        : change((current) => ({ ...current, [name]: parsed }));
    },
  });

  const common: Field[] = [
    { name: 'id', value: id, write: (to) => renameControl({ from: id, to }) },
    {
      name: 'label',
      value: control.label ?? '',
      write: (label) => change((current) => ({ ...current, label })),
    },
  ];

  return { change, number, common };
};

const range = ({ control }: Options<'knob' | 'slider'>): readonly Field[] => {
  const { change, number, common } = fieldsOf(control);
  const curves = ['linear', 'exp', 'square'] as const;

  return [
    ...common,
    number('min', control.min),
    number('max', control.max),
    number('default', control.default),
    {
      name: 'curve',
      value: control.curve ?? 'linear',
      options: curves,
      write: (text: string) => {
        const curve = curves.find((option) => option === text) ?? 'linear';
        return change((current) => ({ ...current, curve }));
      },
    },
  ];
};

const jack = ({ control, spec }: Options<'jack'>): readonly Field[] => {
  const { id, dir, normal = '' } = control;
  const { change, common } = fieldsOf(control);

  // Only inputs can be normalled, and only to other inputs.
  const sources = spec.controls.flatMap((other) =>
    other.kind === 'jack' && other.dir === 'in' && other.id !== id ? [other.id] : [],
  );

  const normalled: Field = {
    name: 'normal',
    value: normal,
    options: ['', ...sources],
    write: (source) =>
      change((current) => {
        if (current.kind !== 'jack') return current;

        const { normal: _, ...rest } = current;
        return source ? { ...rest, normal: source } : rest;
      }),
  };

  return dir === 'in' ? [...common, normalled] : common;
};

const basic = ({ control }: Options<Control['kind']>) => fieldsOf(control).common;

const byKind: { readonly [K in Control['kind']]: (options: Options<K>) => readonly Field[] } = {
  knob: range,
  slider: range,
  jack,
  switch: basic,
  button: basic,
  led: basic,
  scope: basic,
};

const kindFields = <K extends Control['kind']>(kind: K, options: Options<K>) =>
  byKind[kind](options);

type Inspected = {
  readonly control: Control;
  readonly spec: ModuleSpec;
  /** Where the control sits, whether the spec or the layout decided that. */
  readonly at: Position;
};

/** The inspector of one control. */
export const controlFields = ({ control, spec, at }: Inspected) => {
  const { number } = fieldsOf(control);

  return [
    ...kindFields(control.kind, { control, spec }),
    number('x', control.x ?? at.x),
    number('y', control.y ?? at.y),
  ];
};
