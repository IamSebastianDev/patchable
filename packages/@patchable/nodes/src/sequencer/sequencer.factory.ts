import type { NodeFactory } from '../instance/node-instance.factory.js';
import { processorLoader } from '../instance/processor-loader.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';
import { sequencer } from './sequencer.manifest.js';
import { SEQUENCER_PROCESSOR, sequencerSource } from './sequencer.processor.js';
import { STEPS } from './sequencer-steps.manifest.js';

const loadSequencer = processorLoader(sequencerSource);

const SETTINGS = ['length', ...STEPS.map((step) => `step${step}` as const)] as const;

/**
 * As with the envelope, inputs and outputs are there at once, and the processor
 * is put between them when it has loaded.
 */
export const createSequencer: NodeFactory = (context, params = {}) => {
  const clock = new GainNode(context);
  const reset = new GainNode(context);
  const outputs = Object.fromEntries(
    Object.keys(sequencer.outputs).map((name) => [name, new GainNode(context)]),
  );

  const settings = new Map<string, number>(
    SETTINGS.map((name) => [name, Number(params[name] ?? sequencer.inputs[name].default)]),
  );
  let node: AudioWorkletNode | undefined;
  let disposed = false;

  const insert = async () => {
    await loadSequencer(context);
    if (disposed) return;

    const ends = Object.values(outputs);
    node = new AudioWorkletNode(context, SEQUENCER_PROCESSOR, {
      numberOfInputs: 2,
      numberOfOutputs: ends.length,
      outputChannelCount: ends.map(() => 1),
    });
    settings.forEach((value, name) => (node!.parameters.get(name)!.value = value));
    clock.connect(node, 0, 0);
    reset.connect(node, 0, 1);
    ends.forEach((end, index) => node!.connect(end, index));
  };
  const ready = insert();

  const setting = (name: (typeof SETTINGS)[number]) => ({
    set: (value: number | string) => {
      settings.set(name, Number(value));
      const param = node?.parameters.get(name);
      if (param) param.value = Number(value);
    },
    // A wire from a knob carries no signal, as its setter does the work.
    connect: () => undefined,
  });

  const dispose = () => {
    disposed = true;
    // A port to the audio thread has no origin to name.
    // oxlint-disable-next-line unicorn/require-post-message-target-origin
    node?.port.postMessage('stop');
    [clock, reset, ...Object.values(outputs), ...(node ? [node] : [])].forEach((part) =>
      part.disconnect(),
    );
  };

  return {
    inputs: {
      clock: signalInput(clock),
      reset: signalInput(reset),
      ...Object.fromEntries(SETTINGS.map((name) => [name, setting(name)])),
    },
    outputs,
    ready,
    dispose,
  };
};
