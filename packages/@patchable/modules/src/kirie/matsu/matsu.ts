import type { Control, ModuleSpec } from '@patchable/spec';
import { type PartTexts, withParts } from '../../parts/with-parts.js';
import { kirieHeader, kirieLabel, kirieMaker } from '../kirie-panel.js';
import { matsuArt } from './matsu-art.js';

const parts: PartTexts = {
  tempo: ['Tempo', 'Beats per minute.'],
  swing: ['Swing', 'Holds back every second sixteenth. Fully left is straight.'],
  run: ['Run', 'The clock goes while lit, and waits where it is while not.'],
  reset: ['Reset', 'Starts the bar over at each pulse.'],
  double: ['x2', 'Two pulses to each sixteenth.'],
  one: ['x1', 'Sixteenth notes, swung.'],
  quarter: ['/4', 'Every beat.'],
};

/** A shape of the picture. */
const ink = (id: 'limbs' | 'needles' | 'pads' | 'hill') =>
  ({
    kind: 'line',
    id,
    x: 0,
    y: 0,
    d: matsuArt[id],
    width: 0,
    filled: true,
    color: 'coal',
  }) as const;

const picture: Control[] = [
  { kind: 'decal', id: 'sun', shape: 'circle', x: 56, y: 138, size: 100, color: 'vermilion' },
  ink('limbs'),
  { kind: 'line', id: 'bark', x: 0, y: 0, d: matsuArt.bark, width: 0.8, color: 'chalk' },
  ink('needles'),
  ink('pads'),
  ink('hill'),
];

const dark = { size: 8, color: 'coal' } as const;
const pale = { size: 8, color: 'chalk' } as const;

/** A clock with a swing, under a pine that stands before the sun. */
export const matsu: ModuleSpec = withParts(parts)({
  id: 'Kirie:Matsu',
  name: 'Matsu',
  creator: 'Kirie',
  description: 'Clock in sixteenths with swing, a doubled and a beat output.',
  category: 'Clock',
  tags: ['clock', 'swing', 'shuffle', 'gate', 'divider'],
  manual: `## Getting started

Patch **x1** to a sequencer's clock input and set **Tempo**. The pulses are sixteenth notes; **/4** gives the beat and **x2** runs twice as fast.

## Swing and stop

Turn **Swing** up to hold back every second sixteenth. The beat stays put. **Run** stops and carries on the clock, and a pulse at **Reset** starts the bar over.`,
  hp: 8,
  color: 'chalk',
  finish: 'moulded',
  label: '',
  controls: [
    ...picture,
    ...kirieHeader({ name: 'Matsu', type: 'clock', widths: [68, 25], kana: 'まつ', seal: '松' }),
    {
      kind: 'knob',
      id: 'tempo',
      x: 52,
      y: 163,
      size: 46,
      min: 20,
      max: 300,
      default: 120,
      curve: 'exp',
      format: 'whole',
      cap: 'chalk',
    },
    kirieLabel({ id: 'tempo_name', x: 52, y: 196, text: 'Tempo', ...dark }),
    { kind: 'knob', id: 'swing', x: 28, y: 232, size: 27, min: 0, max: 1, default: 0, cap: 'coal' },
    { kind: 'led', id: 'lamp', x: 60, y: 234, size: 8, color: 'vermilion' },
    {
      kind: 'button',
      id: 'run',
      x: 92,
      y: 232,
      size: 22,
      shape: 'square',
      mode: 'toggle',
      default: true,
      cap: 'coal',
      color: 'vermilion',
    },
    kirieLabel({ id: 'swing_name', x: 28, y: 253, text: 'Swing', ...dark }),
    kirieLabel({ id: 'run_name', x: 92, y: 253, text: 'Run', ...dark }),
    // One plate around the three outputs, stepping up to the fourth jack.
    {
      kind: 'line',
      id: 'plate',
      x: 0,
      y: 0,
      d: 'M63 273H113V360H7V318H63Z',
      width: 0,
      filled: true,
      color: 'vermilion',
    },
    { kind: 'jack', id: 'reset', x: 30, y: 292, dir: 'in', gate: true },
    { kind: 'jack', id: 'double', x: 90, y: 292, dir: 'out', gate: true },
    { kind: 'jack', id: 'one', x: 30, y: 332, dir: 'out', gate: true },
    { kind: 'jack', id: 'quarter', x: 90, y: 332, dir: 'out', gate: true },
    kirieLabel({ id: 'reset_name', x: 30, y: 311, text: 'Reset', ...pale }),
    kirieLabel({ id: 'double_name', x: 90, y: 311, text: '×2', ...pale }),
    kirieLabel({ id: 'one_name', x: 30, y: 352, text: '×1', ...pale }),
    kirieLabel({ id: 'quarter_name', x: 90, y: 352, text: '/4', ...pale }),
    kirieMaker,
  ],
  nodes: [
    // One counts the sixteenths, swung; the other the beats, which stay put.
    { id: 'sixteenths', type: 'sequencer', params: { length: 1, ticks: 4 } },
    { id: 'beats', type: 'sequencer', params: { length: 1, ticks: 1 } },
  ],
  wires: [
    ['tempo', 'sixteenths.tempo'],
    ['tempo', 'beats.tempo'],
    ['swing', 'sixteenths.swing'],
    ['run', 'sixteenths.run'],
    ['run', 'beats.run'],
    ['reset', 'sixteenths.reset'],
    ['reset', 'beats.reset'],
    ['sixteenths.gate', 'one'],
    ['sixteenths.double', 'double'],
    ['beats.gate', 'quarter'],
    ['beats.gate', 'lamp'],
  ],
});
