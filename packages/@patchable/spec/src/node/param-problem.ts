import type { InputPort } from './node-manifest.js';

type Candidate = {
  readonly port: InputPort | undefined;
  readonly value: number | string;
};

/** Why a starting value does not fit its input, or `undefined` when it does. */
export const paramProblem = ({ port, value }: Candidate) => {
  if (!port) return 'the node has no such input.';

  switch (port.type) {
    case 'sig':
      return 'a signal input takes no starting value.';

    case 'sound':
      return 'a sound input takes no starting value.';

    case 'enum': {
      const known = port.options.some((option) => option === value);
      return known ? undefined : `expected one of ${port.options.join(', ')}.`;
    }

    case 'param':
    case 'value': {
      const { min = -Infinity, max = Infinity } = port;
      if (typeof value !== 'number') return 'expected a number.';
      if (value < min) return `below the minimum of ${min}.`;
      return value > max ? `above the maximum of ${max}.` : undefined;
    }
  }
};
