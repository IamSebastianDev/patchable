import type { Wire } from '@patchable/spec';

type Drum = {
  /** What is wired to the five values, in order. */
  readonly knobs: readonly string[];
  readonly moves: readonly string[];
  readonly out: string;
};

/**
 * How every Sheepy drum is wired to its one program, `drum`: the knobs to its
 * values, the trigger, Gain and three jacks to its inputs, the button after
 * them, and its sound and envelope to the output and the lamp.
 */
export const drumWires = ({ knobs, moves, out }: Drum): Wire[] => [
  ...knobs.map((knob, index): Wire => [knob, `drum.p${index + 1}`]),
  ...['trig_in', 'gain_in', ...moves, 'bonk'].map((from, index): Wire => [
    from,
    `drum.in${index + 1}`,
  ]),
  ['drum.out1', out],
  ['drum.out2', 'lamp'],
];
