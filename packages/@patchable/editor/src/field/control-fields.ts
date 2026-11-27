import { IdSchema, type Control, type ModuleSpec } from '@patchable/spec';
import * as v from 'valibot';
import { renameControl } from '../transform/rename-control.js';
import { updateControl } from '../transform/update-control.js';
import type { Field } from './field.js';
import { numberRule } from './number-rule.js';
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
const fieldsOf = (control: Control, others: readonly Control[] = []) => {
  const { id } = control;
  const change = (next: (current: Control) => Control) => updateControl({ id, change: next });

  const number = (name: 'min' | 'max' | 'default' | 'x' | 'y', value?: number): Field => ({
    name,
    value: value === undefined ? '' : String(value),
    rules: [numberRule],
    write: (text: string) => {
      const parsed = parseNumber(text);

      return parsed === undefined
        ? (spec: ModuleSpec) => spec
        : change((current) => ({ ...current, [name]: parsed }));
    },
  });

  const common: Field[] = [
    {
      name: 'id',
      value: id,
      rules: [
        {
          message: 'Lowercase letters, digits and _, starting with a letter.',
          passes: (text) => v.is(IdSchema, text),
        },
        {
          message: 'Another control has this id.',
          passes: (text) => !others.some((other) => other !== control && other.id === text),
        },
      ],
      write: (to) => renameControl({ from: id, to }),
    },
    {
      name: 'label',
      value: control.label ?? '',
      write: (label) => change((current) => ({ ...current, label })),
    },
  ];

  return { change, number, common };
};

const range = ({ control, spec }: Options<'knob' | 'slider'>): readonly Field[] => {
  const { change, number, common } = fieldsOf(control, spec.controls);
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
  const { change, common } = fieldsOf(control, spec.controls);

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

const basic = ({ control, spec }: Options<Control['kind']>) =>
  fieldsOf(control, spec.controls).common;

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
