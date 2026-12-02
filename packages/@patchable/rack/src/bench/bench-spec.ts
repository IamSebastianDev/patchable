import type { ModuleSpec } from '@patchable/spec';

/**
 * What a module being designed is tried against: sources to feed it, and ways to
 * hear and to read what comes out. A label starts each group of controls, and the
 * order is that of the rail, top to bottom.
 */
export const benchSpec: ModuleSpec = {
  creator: 'Patchable',
  id: 'Patchable:Test bench',
  name: 'Test bench',
  controls: [
    { id: 'sine_name', kind: 'label', text: 'Sine' },
    { id: 'sine', kind: 'jack', dir: 'out' },
    { id: 'saw_name', kind: 'label', text: 'Saw' },
    { id: 'saw', kind: 'jack', dir: 'out' },
    { id: 'noise_name', kind: 'label', text: 'Noise' },
    { id: 'noise', kind: 'jack', dir: 'out' },
    { id: 'gate_name', kind: 'label', text: 'Gate' },
    { id: 'play', kind: 'button' },
    { id: 'gate', kind: 'jack', dir: 'out' },
    { id: 'pitch_name', kind: 'label', text: 'Pitch' },
    { id: 'octave', kind: 'knob', min: -2, max: 2, default: 0, size: 28 },
    { id: 'pitch', kind: 'jack', dir: 'out' },
    { id: 'lfo_name', kind: 'label', text: 'LFO' },
    { id: 'rate', kind: 'knob', min: 0.1, max: 20, default: 2, curve: 'exp', size: 28 },
    { id: 'lfo', kind: 'jack', dir: 'out' },
    { id: 'out_name', kind: 'label', text: 'Out', plate: true },
    { id: 'out', kind: 'jack', dir: 'in' },
    { id: 'level_name', kind: 'label', text: 'Level', plate: true },
    { id: 'level', kind: 'jack', dir: 'in' },
    { id: 'meter', kind: 'meter' },
  ],
  nodes: [
    { id: 'low', type: 'oscillator', params: { type: 'sine', frequency: 220 } },
    { id: 'bright', type: 'oscillator', params: { type: 'sawtooth', frequency: 110 } },
    { id: 'hiss', type: 'noise' },
    { id: 'steady', type: 'constantSource', params: { offset: 0 } },
    { id: 'slow', type: 'oscillator', params: { type: 'sine' } },
    { id: 'speakers', type: 'destination' },
  ],
  wires: [
    ['low.out', 'sine'],
    ['bright.out', 'saw'],
    ['hiss.out', 'noise'],
    ['play', 'gate'],
    ['octave', 'steady.offset'],
    ['steady.out', 'pitch'],
    ['rate', 'slow.frequency'],
    ['slow.out', 'lfo'],
    ['out', 'speakers.in'],
    ['level', 'meter'],
  ],
};
