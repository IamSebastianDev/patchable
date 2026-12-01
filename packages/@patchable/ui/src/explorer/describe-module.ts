import type { Control, ModuleSpec } from '@patchable/spec';
import { jackTitle } from '../jack/jack-title.js';
import { formatValue } from '../shared/format-value.js';

/** A part by name, what can be told from the spec, and what its maker says of it. */
export type Part = {
  /** The control it is on the panel. */
  readonly id: string;
  readonly name: string;
  readonly about: string;
  readonly description?: string | undefined;
};

type Of<K> = Extract<Control, { kind: K }>;

/** Without a name of its own, a part goes by its id, written to be read. */
const named = ({ id, name }: { readonly id: string; readonly name?: string | undefined }) =>
  name || id.replaceAll('_', ' ');

const range = (control: Of<'knob' | 'slider'>) => {
  const { min, max, default: initial, format } = control;
  const printed = (value: number) => formatValue(value, format);

  return {
    id: control.id,
    name: named(control),
    about: `${printed(min)} to ${printed(max)}, starts at ${printed(initial)}`,
    description: control.description,
  };
};

const options = (control: Of<'switch'>) => ({
  id: control.id,
  name: named(control),
  about: (control.labels ?? control.options).join(', '),
  description: control.description,
});

const pressed = (control: Of<'button'>) => ({
  id: control.id,
  name: named(control),
  about: control.mode === 'toggle' ? 'stays on when pressed' : 'on while held',
  description: control.description,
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
      const source = spec.controls.find(({ id }) => id === control.normal);
      const from = source?.kind === 'jack' ? `, from ${named(source)} while unpatched` : '';

      const about = `${carries}${from}`;

      return [{ id: control.id, name: named(control), about, description: control.description }];
    });

  return {
    inputs: jacks('in'),
    outputs: jacks('out'),
    controls: spec.controls.flatMap(worked),
  };
};
