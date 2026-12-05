import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';
import { expect } from 'vitest';

type Options<Output extends string> = {
  readonly spec: ModuleSpec;
  readonly length: number;
  /** Where the controls stand. Set explicitly, so that starting sounds may change. */
  readonly values: Readonly<Record<string, number>>;
  /** Plain signal fixtures, by the jack each is patched into. */
  readonly inputs?: Readonly<Record<string, Float32Array>> | undefined;
  readonly outputs: readonly Output[];
};

/** Play plain signal fixtures through a module, and hear each of the jacks asked for. */
export const renderModule = async <Output extends string>(options: Options<Output>) => {
  const { spec, length, values, inputs = {}, outputs } = options;
  const context = new OfflineAudioContext(outputs.length, length, 48000);
  const module = instantiate(spec, context);
  const merge = context.createChannelMerger(outputs.length);
  merge.connect(context.destination);
  Object.entries(values).forEach(([control, value]) => module.set(control, value));
  outputs.forEach((jack, index) => {
    const channel = context.createGain();
    module.connect(jack, channel);
    channel.connect(merge, 0, index);
  });

  const sources = Object.entries(inputs).map(([jack, samples]) => {
    const buffer = context.createBuffer(1, length, 48000);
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

    return (jack: Output) => rendered.getChannelData(outputs.indexOf(jack));
  } finally {
    module.dispose();
    sources.forEach((source) => source.disconnect());
    merge.disconnect();
  }
};
