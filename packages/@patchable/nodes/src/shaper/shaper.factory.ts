import { enumInput } from '../instance/enum-input.factory.js';
import type { NodeFactory } from '../instance/node-instance.factory.js';
import { paramInput } from '../instance/param-input.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';
import { curveOf, REACH } from './shaper-curves.js';
import { shaper } from './shaper.manifest.js';

export const createShaper: NodeFactory = (context, params = {}) => {
  const drive = new GainNode(context);
  // A wave shaper reads from -1 to 1, so the signal is brought within it.
  const within = new GainNode(context);
  const out = new GainNode(context);
  drive.connect(within);
  let bend: WaveShaperNode | undefined;

  // A shaper's curve is set once, so another curve is another shaper.
  const curve = enumInput({
    options: shaper.inputs.curve.options,
    assign: (name) => {
      within.disconnect();
      bend?.disconnect();
      within.gain.value = 1 / REACH[name];
      bend = new WaveShaperNode(context, { curve: curveOf(name) });
      within.connect(bend).connect(out);
    },
  });
  const inputs = { in: signalInput(drive), drive: paramInput(drive.gain), curve };

  curve.set(params['curve'] ?? shaper.inputs.curve.default);
  if (params['drive'] !== undefined) inputs.drive.set(params['drive']);

  const dispose = () => [drive, within, out, bend!].forEach((part) => part.disconnect());

  return { inputs, outputs: { out }, dispose };
};
