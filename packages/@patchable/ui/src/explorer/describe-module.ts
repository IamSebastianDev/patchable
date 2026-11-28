import type { Control, ModuleSpec } from '@patchable/spec';
import { jackTitle } from '../jack/jack-title.js';
import { formatValue } from '../shared/format-value.js';

/** A part by name, and what there is to say about it. */
export type Part = { readonly name: string; readonly about: string };

type Of<K> = Extract<Control, { kind: K }>;

/** Ids are what parts are called, written the way a program likes them. */
const named = (id: string) => id.replaceAll('_', ' ');

const range = ({ id, min, max, default: initial, format }: Of<'knob' | 'slider'>) => {
  const printed = (value: number) => formatValue(value, format);

  return {
    name: named(id),
    about: `${printed(min)} to ${printed(max)}, starts at ${printed(initial)}`,
  };
};

const options = ({ id, options: all, labels = all }: Of<'switch'>) => ({
  name: named(id),
  about: labels.join(', '),
});

const pressed = ({ id, mode }: Of<'button'>) => ({
  name: named(id),
  about: mode === 'toggle' ? 'stays on when pressed' : 'on while held',
});

/** What can be worked by hand on a panel, and how far. */
const worked = (control: Control): Part[] => {
  if (control.kind === 'knob' || control.kind === 'slider') return [range(control)];
  if (control.kind === 'switch') return [options(control)];

  return control.kind === 'button' ? [pressed(control)] : [];
};

/** What a module takes, gives and can be set to, as far as its spec tells. */
export const describeModule = (spec: ModuleSpec) => {
  const jacks = (dir: 'in' | 'out') =>
    spec.controls.flatMap((control): Part[] => {
      if (control.kind !== 'jack' || control.dir !== dir) return [];

      // `Gate in` says its direction, which the list it is in does already.
      const [carries] = jackTitle(spec, control.id, dir).split(' ');
      const normal = control.normal ? `, from ${named(control.normal)} while unpatched` : '';

      return [{ name: named(control.id), about: `${carries}${normal}` }];
    });

  return {
    inputs: jacks('in'),
    outputs: jacks('out'),
    controls: spec.controls.flatMap(worked),
  };
};
