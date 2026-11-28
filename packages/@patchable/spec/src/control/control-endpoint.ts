import type { Endpoint } from '../wire/endpoint.js';
import type { Control } from './control-schema.js';
import type { PrintedKind } from './is-printed.js';

/**
 * How a control looks from inside its module. This flips the direction of a
 * jack: an input jack is where a signal comes from.
 */
type Facing = {
  readonly kind: Exclude<Control['kind'], PrintedKind>;
  readonly dir?: 'in' | 'out' | undefined;
};

export const controlEndpoint = (control: Facing) => {
  switch (control.kind) {
    case 'knob':
    case 'slider':
      return { role: 'source', type: 'value' } satisfies Endpoint;
    case 'switch':
      return { role: 'source', type: 'enum' } satisfies Endpoint;
    case 'display':
      return { role: 'target', type: 'enum' } satisfies Endpoint;
    case 'button':
      return { role: 'source', type: 'sig' } satisfies Endpoint;
    case 'jack':
      return { role: control.dir === 'in' ? 'source' : 'target', type: 'sig' } satisfies Endpoint;
    case 'screen':
      return { role: 'target', type: 'trace' } satisfies Endpoint;
    case 'led':
    case 'meter':
      return { role: 'target', type: 'sig' } satisfies Endpoint;
  }
};
