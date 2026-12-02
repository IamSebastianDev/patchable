import { instantiate, patch } from '@patchable/runtime';
import { halos } from '../../src/organic-ambiance/halos/halos.js';

type Options = {
  readonly seconds?: number;
  readonly rate?: number;
  readonly settings?: Readonly<Record<string, number>>;
  readonly input?: (time: number) => number;
  readonly right?: (time: number) => number;
  readonly cv?: Readonly<Record<string, number>>;
  readonly later?: readonly (readonly [number, string, number])[];
  readonly links?: readonly (readonly [string, string])[];
};

const outputs = ['out_l', 'out_r', 'send_l', 'send_r', 'drift', 'envelope'] as const;

/** Render the actual module, including its native cycle breakers and normals. */
export const renderHalos = async (options: Options = {}) => {
  const { seconds = 3, rate = 48_000, settings = {}, cv = {}, later = [], links = [] } = options;
  const context = new OfflineAudioContext(outputs.length, Math.round(seconds * rate), rate);
  const module = instantiate(halos, context);
  Object.entries({ shimmer: 0, ...settings }).forEach(([id, value]) => module.set(id, value));
  const input =
    options.input ??
    ((time) => (time >= 0.05 && time < 0.15 ? Math.sin(2 * Math.PI * 250 * time) * 0.4 : 0));
  const wave = (jack: string, sound: (time: number) => number) => {
    const data = Float32Array.from({ length: Math.round(seconds * rate) }, (_, index) =>
      sound(index / rate),
    );
    const buffer = context.createBuffer(1, data.length, rate);
    buffer.copyToChannel(data, 0);
    const source = new AudioBufferSourceNode(context, { buffer });
    const inlet = module.inlet(jack);
    inlet.occupy();
    source.connect(inlet.node);
    source.start();
    return data;
  };
  const dry = wave('in_l', input);
  const dryRight = options.right ? wave('in_r', options.right) : dry;
  Object.entries(cv).forEach(([jack, offset]) => {
    const source = new ConstantSourceNode(context, { offset });
    const inlet = module.inlet(jack);
    inlet.occupy();
    source.connect(inlet.node);
    source.start();
  });
  links.forEach(([from, to]) => patch({ from: { module, jack: from }, to: { module, jack: to } }));
  const merger = new ChannelMergerNode(context, { numberOfInputs: outputs.length });
  outputs.forEach((jack, index) => {
    const channel = new GainNode(context);
    module.connect(jack, channel);
    channel.connect(merger, 0, index);
  });
  merger.connect(context.destination);
  await module.ready;
  const changes = later.map(([at, control, value]) =>
    context.suspend(at).then(async () => {
      module.set(control, value);
      await context.resume();
    }),
  );
  const buffer = await context.startRendering();
  await Promise.all(changes);
  const channels = {
    out_l: buffer.getChannelData(0),
    out_r: buffer.getChannelData(1),
    send_l: buffer.getChannelData(2),
    send_r: buffer.getChannelData(3),
    drift: buffer.getChannelData(4),
    envelope: buffer.getChannelData(5),
  };
  const rms = (jack: (typeof outputs)[number], from: number, to = seconds) => {
    const samples = channels[jack].subarray(Math.round(from * rate), Math.round(to * rate));
    return Math.sqrt(samples.reduce((sum, value) => sum + value * value, 0) / samples.length);
  };
  const faults = module.faults();
  module.dispose();
  return { channels, dry, dryRight, rms, faults, rate };
};
