import { instantiate } from '@patchable/runtime';
import type { ModuleSpec } from '@patchable/spec';

const RATE = 48_000;

type Strike = {
  readonly out: string;
  readonly knobs?: Readonly<Record<string, number>>;
  /** The steady voltage at each patched jack, besides the trigger. */
  readonly into?: Readonly<Record<string, number>>;
  /** When, in seconds, what is patched goes low again. Left out, never. */
  readonly until?: Readonly<Record<string, number>>;
};

/** A drum struck once, and a second of what came out of it. */
export const strike = async (
  drum: ModuleSpec,
  { out, knobs = {}, into = {}, until = {} }: Strike,
) => {
  const context = new OfflineAudioContext(1, RATE, RATE);
  const module = instantiate(drum, context);
  Object.entries(knobs).forEach(([knob, value]) => module.set(knob, value));
  Object.entries({ trig_in: 1, ...into }).forEach(([jack, offset]) => {
    const inlet = module.inlet(jack);
    inlet.occupy();
    const source = new ConstantSourceNode(context, { offset });
    const low = until[jack];
    if (low !== undefined) source.offset.setValueAtTime(0, low);
    source.connect(inlet.node);
    source.start();
  });
  module.connect(out, context.destination);
  await module.ready;

  const samples = (await context.startRendering()).getChannelData(0);
  const peak = (from: number, to: number) =>
    samples.subarray(from * RATE, to * RATE).reduce((max, at) => Math.max(max, Math.abs(at)), 0);
  /** How often it rises through zero, which is higher the brighter it is. */
  const rises = (from: number, to: number) =>
    samples
      .subarray(from * RATE, to * RATE)
      .reduce(
        (count, at, index, all) => count + (index && all[index - 1]! < 0 && at >= 0 ? 1 : 0),
        0,
      ) /
    (to - from);

  return { peak, rises };
};
