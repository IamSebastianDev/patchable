import { instantiate } from '@patchable/runtime';
import { expect } from 'vitest';
import { nami } from '../../src/kirie/nami/nami.js';

type Options = {
  readonly inputs?: Readonly<Record<string, Float32Array>>;
  readonly values?: Readonly<Record<string, number>>;
  readonly output?: 'bi' | 'uni';
};

export const LENGTH = 48000;

// Explicit test settings allow the instrument's starting sound to change.
const settings = { rate: 4, shape: 0, amount: 0.25 };

/** Run the module for a second, with plain signal fixtures patched in. */
export const renderNami = async ({ inputs = {}, values = {}, output = 'bi' }: Options) => {
  const context = new OfflineAudioContext(1, LENGTH, 48000);
  const module = instantiate(nami, context);
  Object.entries({ ...settings, ...values }).forEach(([control, value]) =>
    module.set(control, value),
  );
  module.connect(output, context.destination);

  const sources = Object.entries(inputs).map(([jack, samples]) => {
    const buffer = context.createBuffer(1, LENGTH, 48000);
    buffer.getChannelData(0).set(samples);
    const source = context.createBufferSource();
    source.buffer = buffer;
    const inlet = module.inlet(jack);
    inlet.occupy();
    source.connect(inlet.node);
    source.start();
    return source;
  });

  try {
    await module.ready;
    const rendered = await context.startRendering();
    expect(module.faults()).toEqual({});

    return rendered.getChannelData(0);
  } finally {
    module.dispose();
    sources.forEach((source) => source.disconnect());
  }
};
