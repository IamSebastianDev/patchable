import type { Control } from '@patchable/spec';
import { sheep } from '../sheep.js';
import { sheepy } from '../sheepy-parts.js';

const { felt, jack, decal } = sheepy;

/** Four sheep mark four stages; the faders stand above their matching CV jacks. */
export const baaathPanel: Control[] = [
  decal('gate_ring', 20, 50, { shape: 'ring', size: 30 }),
  decal('out_gear', 100, 50, { shape: 'mug', size: 36 }),
  decal('breathe_path', 60, 50, { shape: 'bar', size: 80, height: 16 }),
  sheep({ id: 'sleepy', x: 11, y: 29, size: 0.65, turn: -18, face: 'asleep' }),
  sheep({ id: 'cheeky', x: 109, y: 29, size: 0.65, turn: 20, face: 'wink', cheeky: true }),
  {
    id: 'title',
    kind: 'label',
    text: 'BÄÄÄTH ADSR',
    x: 60,
    y: 12.5,
    size: 9,
    color: 'graphite',
    style: 'marker',
  },
  { id: 'breathe', kind: 'button', x: 60, y: 50, size: 28, cap: 'signal', lamp: 'gate_lamp' },
  { id: 'gate_lamp', kind: 'led', x: 60, y: 50, size: 12, color: 'signal' },
  jack('gate', 'in', 20, 50),
  jack('out', 'out', 100, 50),
  felt('gate_name', 'Gate', 20, 73, 5),
  felt('breathe_name', 'Breathe!', 60, 74, 5),
  felt('out_name', 'Env', 100, 73, 5),
  ...(['attack', 'decay', 'sustain', 'release'] as const).flatMap((stage, index): Control[] => {
    const x = 18 + index * 28;
    const time = { min: 0.003, max: 10, curve: 'exp', format: 'time' } as const;
    const ranges = {
      attack: { ...time, default: 0.01 },
      decay: { ...time, default: 0.15 },
      sustain: { min: 0, max: 1, default: 0.6 },
      release: { ...time, default: 0.3 },
    };
    const faces = ['stare', 'wink', 'asleep', 'dead'] as const;

    return [
      {
        id: stage,
        kind: 'slider',
        x,
        y: 150,
        size: 104,
        style: 'upright',
        cap: 'signal',
        ...ranges[stage],
      },
      felt(`${stage}_name`, stage[0]!.toUpperCase(), x, 92, 7),
      sheep({
        id: `${stage}_sheep`,
        x,
        y: 222,
        size: 0.85,
        turn: index % 2 ? 9 : -9,
        face: faces[index]!,
      }),
      {
        id: `${stage}_lamp`,
        kind: 'led',
        x,
        y: 222,
        size: 24,
        color: 'signal',
        behind: `${stage}_sheep`,
        essential: true,
      },
      decal(`${stage}_ring`, x, 282, { shape: 'ring', size: 27 }),
      jack(`${stage}_gate`, 'out', x, 282),
      felt(`${stage}_gate_name`, stage[0]!.toUpperCase(), x, 302, 5),
      jack(`${stage}_cv`, 'in', x, 332),
      felt(`${stage}_cv_name`, `${stage[0]!.toUpperCase()} CV`, x, 352, 4),
    ];
  }),
  {
    id: 'mode',
    kind: 'switch',
    x: 31,
    y: 255,
    appearance: 'slide',
    options: ['Gate', 'Trigger'],
    default: 'Gate',
  },
  felt('gate_mode_name', 'Gate', 13, 263, 4),
  felt('trigger_mode_name', 'Trig', 13, 246, 4),
  { id: 'curve', kind: 'knob', x: 96, y: 255, size: 24, cap: 'bone', min: -1, max: 1, default: 0 },
  felt('curve_name', 'Curve', 65, 255, 5),
  {
    id: 'maker',
    kind: 'label',
    text: 'A Sheepy Envelope',
    x: 60,
    y: 370,
    size: 7,
    color: 'signal',
    style: 'marker',
  },
];
