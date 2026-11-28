import type { NodeFactory } from '../instance/node-instance.factory.js';
import { processorLoader } from '../instance/processor-loader.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';
import { envelope } from './envelope.manifest.js';
import { ENVELOPE_PROCESSOR, envelopeSource } from './envelope.processor.js';

const TIMES = ['attack', 'decay', 'sustain', 'release'] as const;
const loadEnvelope = processorLoader(envelopeSource);

/**
 * A processor takes a moment to load and nodes are made at once, so the gate and
 * the output are there from the start and the envelope is put between them when
 * it is ready.
 */
export const createEnvelope: NodeFactory = (context, params = {}) => {
  const gate = new GainNode(context);
  const out = new GainNode(context);

  const settings = new Map<string, number>(
    TIMES.map((name) => [name, Number(params[name] ?? envelope.inputs[name].default)]),
  );
  let node: AudioWorkletNode | undefined;
  let disposed = false;

  const insert = async () => {
    await loadEnvelope(context);
    if (disposed) return;

    node = new AudioWorkletNode(context, ENVELOPE_PROCESSOR, { outputChannelCount: [1] });
    settings.forEach((value, name) => (node!.parameters.get(name)!.value = value));
    gate.connect(node).connect(out);
  };
  const ready = insert();

  const setting = (name: (typeof TIMES)[number]) => ({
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
    // Told to stop, or it would run on with nothing connected.
    // A port to the audio thread has no origin to name.
    // oxlint-disable-next-line unicorn/require-post-message-target-origin
    node?.port.postMessage('stop');
    node?.disconnect();
    gate.disconnect();
    out.disconnect();
  };

  return {
    inputs: {
      gate: signalInput(gate),
      attack: setting('attack'),
      decay: setting('decay'),
      sustain: setting('sustain'),
      release: setting('release'),
    },
    outputs: { out },
    ready,
    dispose,
  };
};
