import { instantiate } from '@patchable/runtime';
import { expect } from 'vitest';
import { matsu } from '../../src/kirie/matsu/matsu.js';

type Options = {
  readonly reset?: Float32Array;
  readonly values?: Readonly<Record<string, number>>;
};

export const LENGTH = 96000;

// Explicit test settings allow the instrument's starting tempo to change.
const settings = { tempo: 120, swing: 0, run: 1 };
const outputs = ['one', 'double', 'quarter'] as const;

/** Run the clock for two seconds, a bar at 120 beats per minute. */
export const renderMatsu = async ({ reset, values = {} }: Options) => {
  const context = new OfflineAudioContext(outputs.length, LENGTH, 48000);
  const module = instantiate(matsu, context);
  const merge = context.createChannelMerger(outputs.length);
  merge.connect(context.destination);
  Object.entries({ ...settings, ...values }).forEach(([control, value]) =>
    module.set(control, value),
  );
  outputs.forEach((jack, index) => {
    const channel = context.createGain();
    module.connect(jack, channel);
    channel.connect(merge, 0, index);
  });

  const source = context.createBufferSource();
  if (reset) {
    const buffer = context.createBuffer(1, LENGTH, 48000);
    buffer.getChannelData(0).set(reset);
    source.buffer = buffer;
    const inlet = module.inlet('reset');
    inlet.occupy();
    source.connect(inlet.node);
    source.start();
  }

  try {
    await module.ready;
    const rendered = await context.startRendering();
    expect(module.faults()).toEqual({});

    return {
      one: rendered.getChannelData(0),
      double: rendered.getChannelData(1),
      quarter: rendered.getChannelData(2),
    };
  } finally {
    module.dispose();
    source.disconnect();
    merge.disconnect();
  }
};
