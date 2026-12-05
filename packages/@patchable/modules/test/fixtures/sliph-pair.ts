import { instantiate } from '@patchable/runtime';
import { expect } from 'vitest';
import { sliph } from '../../src/nada-instruments/sliph/sliph.js';

// Test inputs, not product defaults: two deliberately different core settings.
// Every control is explicit so a new starting sound does not change the tests.
const settings = {
  frequency1: 500,
  frequency2: 1200,
  resonance1: 0.2,
  resonance2: 0.3,
  drive1: 0.4,
  drive2: 0.6,
  character1: 0,
  character2: 0.4,
  mode1: 0,
  mode2: 0.25,
  frequency_amount1: 1,
  frequency_amount2: 1,
  resonance_amount1: 1,
  resonance_amount2: 1,
  routing: 0.5,
  routing_amount: 0,
  shift: 0,
};

/** Two complete Sliph instances with real sources, cables and output capture. */
export const sliphPair = () => {
  const context = new OfflineAudioContext(6, 1024, 48000);
  const merge = context.createChannelMerger(6);
  merge.connect(context.destination);

  const create = (offset: number) => {
    const module = instantiate(sliph, context);
    Object.entries(settings).forEach(([control, value]) => module.set(control, value));
    ['out1', 'out2', 'main'].forEach((jack, index) => {
      const channel = context.createGain();
      module.connect(jack, channel);
      channel.connect(merge, 0, offset + index);
    });

    const connect = (jack: string, source: AudioNode) => {
      const inlet = module.inlet(jack);
      const release = inlet.occupy();
      source.connect(inlet.node);

      return () => {
        source.disconnect(inlet.node);
        release();
      };
    };

    const input = (jack: string, value: number) => {
      const source = context.createConstantSource();
      source.offset.value = value;
      const disconnect = connect(jack, source);
      source.start();

      return () => {
        disconnect();
        source.stop();
      };
    };

    return { module, connect, input };
  };

  const first = create(0);
  const second = create(3);
  const copies = [first, second];

  const render = async () => {
    try {
      await Promise.all(copies.map(({ module }) => module.ready));
      const buffer = await context.startRendering();
      copies.forEach(({ module }) => expect(module.faults()).toEqual({}));
      const samples = (offset: number) => ({
        out1: buffer.getChannelData(offset),
        out2: buffer.getChannelData(offset + 1),
        main: buffer.getChannelData(offset + 2),
      });

      return { first: samples(0), second: samples(3) };
    } finally {
      copies.forEach(({ module }) => module.dispose());
      merge.disconnect();
    }
  };

  return { context, first, second, render };
};
