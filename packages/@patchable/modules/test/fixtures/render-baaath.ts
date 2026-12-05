import { instantiate } from '@patchable/runtime';
import { expect } from 'vitest';
import { baaath } from '../../src/sheepy-tunes/baaath/baaath.js';

type Options = {
  readonly gate: Float32Array;
  readonly values?: Readonly<Record<string, number>>;
  readonly cv?: Readonly<Record<string, number>>;
  readonly envelope?: boolean;
};

// Explicit test settings allow the instrument's starting sound to change.
const settings = {
  attack: 0.01,
  decay: 0.02,
  sustain: 0.6,
  release: 0.03,
  curve: 0,
  mode: 0,
  breathe: 0,
};
const outputs = ['out', 'attack_gate', 'decay_gate', 'sustain_gate', 'release_gate'] as const;

/** Play plain gate fixtures through the complete module and its real stage decoder. */
export const renderBaaath = async ({ gate, values = {}, cv = {}, envelope = true }: Options) => {
  const context = new OfflineAudioContext(5, gate.length, 48000);
  const module = instantiate(baaath, context);
  const merge = context.createChannelMerger(5);
  merge.connect(context.destination);
  Object.entries({ ...settings, ...values }).forEach(([control, value]) =>
    module.set(control, value),
  );
  outputs
    .filter((jack) => envelope || jack !== 'out')
    .forEach((jack) => {
      const channel = context.createGain();
      module.connect(jack, channel);
      channel.connect(merge, 0, outputs.indexOf(jack));
    });

  const connect = (jack: string, source: AudioNode) => {
    const inlet = module.inlet(jack);
    inlet.occupy();
    source.connect(inlet.node);
  };

  const buffer = context.createBuffer(1, gate.length, 48000);
  buffer.getChannelData(0).set(gate);
  const source = context.createBufferSource();
  source.buffer = buffer;
  connect('gate', source);
  source.start();
  const voltages = Object.entries(cv).map(([jack, value]) => {
    const voltage = context.createConstantSource();
    voltage.offset.value = value;
    connect(jack, voltage);
    voltage.start();
    return voltage;
  });

  try {
    await module.ready;
    const rendered = await context.startRendering();
    expect(module.faults()).toEqual({});

    return {
      envelope: rendered.getChannelData(0),
      attack: rendered.getChannelData(1),
      decay: rendered.getChannelData(2),
      sustain: rendered.getChannelData(3),
      release: rendered.getChannelData(4),
    };
  } finally {
    module.dispose();
    source.disconnect();
    voltages.forEach((voltage) => {
      voltage.stop();
      voltage.disconnect();
    });
    merge.disconnect();
  }
};
