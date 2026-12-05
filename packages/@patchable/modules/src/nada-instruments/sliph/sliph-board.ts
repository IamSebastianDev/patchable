import type { ModuleSpec } from '@patchable/spec';
import { filterCode } from './filter-code.js';
import { mixCode } from './mix-code.js';
import { routingCode } from './routing-code.js';

/** One board for both panels, with the signal path laid out left to right. */
export const sliphBoard = {
  nodes: [
    { id: 'filter1', type: 'firmware', code: filterCode, x: 20, y: 20 },
    { id: 'routing', type: 'firmware', code: routingCode, x: 220, y: 20 },
    { id: 'filter2', type: 'firmware', code: filterCode, x: 420, y: 20 },
    { id: 'mix', type: 'firmware', code: mixCode, x: 620, y: 20 },
  ],
  wires: [
    ...[1, 2].flatMap((side): ModuleSpec['wires'] => [
      [`frequency${side}`, `filter${side}.p1`],
      [`resonance${side}`, `filter${side}.p2`],
      [`drive${side}`, `filter${side}.p3`],
      [`character${side}`, `filter${side}.p4`],
      [`mode${side}`, `filter${side}.p5`],
      [`frequency_amount${side}`, `filter${side}.p6`],
      [`resonance_amount${side}`, `filter${side}.p7`],
      [`frequency_cv${side}`, `filter${side}.in2`],
      [`voct${side}`, `filter${side}.in3`],
      [`resonance_cv${side}`, `filter${side}.in4`],
      [`drive_cv${side}`, `filter${side}.in5`],
      [`mode_cv${side}`, `filter${side}.in6`],
      [`filter${side}.out1`, `out${side}`],
      [`filter${side}.out3`, `level${side}`],
      [`filter${side}.out1`, `mix.in${side}`],
    ]),
    ['in1', 'filter1.in1'],
    ['in1', 'routing.in1'],
    ['filter1.out1', 'routing.in2'],
    ['in2', 'routing.in3'],
    ['routing_cv', 'routing.in4'],
    ['routing.out1', 'filter2.in1'],
    ['routing', 'routing.p1'],
    ['routing_amount', 'routing.p2'],
    ['routing', 'mix.p1'],
    ['routing_amount', 'mix.p2'],
    ['routing_cv', 'mix.in3'],
    ['filter1.out2', 'filter2.in7'],
    ['shift', 'filter2.in8'],
    ['shift', 'coupled'],
    ['mix.out1', 'main'],
  ],
} satisfies Pick<ModuleSpec, 'nodes' | 'wires'>;
