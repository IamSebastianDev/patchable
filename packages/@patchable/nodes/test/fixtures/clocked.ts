import type { NodeInstance } from '../../src/instance/node-instance.factory.js';
import { offline, SAMPLE_RATE } from './offline.js';

const STEP = 0.02;

type Clocked = {
  readonly node: (context: BaseAudioContext) => NodeInstance;
  readonly output: string;
  readonly steps?: number;
};

/** What an output holds after each of some clocks into `clock`. */
export const clocked = async ({ node: make, output, steps = 12 }: Clocked) => {
  const context = offline(steps * STEP);
  const node = make(context);
  const clock = new ConstantSourceNode(context, { offset: 0 });
  for (let at = 0; at < steps; at += 1) {
    clock.offset.setValueAtTime(1, at * STEP);
    clock.offset.setValueAtTime(0, at * STEP + STEP / 2);
  }
  node.inputs['clock']!.connect!(clock);
  clock.start();
  node.outputs[output]!.connect(context.destination);
  await node.ready;
  const samples = (await context.startRendering()).getChannelData(0);

  return Array.from(
    { length: steps },
    (_, at) => samples[Math.round((at + 0.4) * STEP * SAMPLE_RATE)]!,
  );
};
