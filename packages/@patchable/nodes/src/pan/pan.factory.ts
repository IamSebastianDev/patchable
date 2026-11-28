import type { NodeFactory } from '../instance/node-instance.factory.js';
import { paramInput } from '../instance/param-input.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';

export const createPan: NodeFactory = (context, params = {}) => {
  const panner = new StereoPannerNode(context);
  const sides = new ChannelSplitterNode(context, { numberOfOutputs: 2 });
  const left = new GainNode(context);
  const right = new GainNode(context);
  panner.connect(sides);
  sides.connect(left, 0);
  sides.connect(right, 1);

  const inputs = { in: signalInput(panner), pan: paramInput(panner.pan) };
  if (params['pan'] !== undefined) inputs.pan.set(params['pan']);

  const dispose = () => [panner, sides, left, right].forEach((part) => part.disconnect());

  return { inputs, outputs: { left, right }, dispose };
};
