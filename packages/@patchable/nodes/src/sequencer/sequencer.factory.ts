import { enumInput } from '../instance/enum-input.factory.js';
import type { NodeFactory } from '../instance/node-instance.factory.js';
import { processorLoader } from '../instance/processor-loader.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';
import { SCALES } from '../scale/scales.manifest.js';
import { sequencer } from './sequencer.manifest.js';
import { SEQUENCER_PROCESSOR, sequencerSource } from './sequencer.processor.js';

const loadSequencer = processorLoader(sequencerSource);

/**
 * As with the envelope, inputs and outputs are there at once, and the processor
 * is put between them when it has loaded. Only the inputs that are wired are
 * joined to it, so that it can tell which are not.
 */
export const createSequencer: NodeFactory = (context, params = {}) => {
  const ports = Object.entries(sequencer.inputs);
  const signals = ports.flatMap(([name, port]) => (port.type === 'sig' ? [name] : []));
  const gates = new Map(signals.map((name) => [name, new GainNode(context)]));
  const wired = new Set<string>();
  const outputs = Object.fromEntries(
    Object.keys(sequencer.outputs).map((name) => [name, new GainNode(context)]),
  );

  const settings = new Map<string, number>();
  let node: AudioWorkletNode | undefined;
  let disposed = false;

  const apply = (name: string, value: number) => {
    settings.set(name, value);
    const param = node?.parameters.get(name);
    if (param) param.value = value;
  };
  const setting = (name: string) => ({
    set: (value: number | string) => apply(name, Number(value)),
    // A wire from a knob carries no signal, as its setter does the work.
    connect: () => undefined,
  });
  const scale = enumInput({
    options: SCALES,
    assign: (chosen) => apply('scale', SCALES.indexOf(chosen)),
  });

  const gate = (name: string) => {
    const { connect } = signalInput(gates.get(name)!);

    return {
      connect: (source: AudioNode) => {
        wired.add(name);
        connect(source);
      },
    };
  };

  const inputs = Object.fromEntries(
    ports.map(([name, port]) => {
      if (port.type === 'sig') return [name, gate(name)];

      return [name, port.type === 'enum' ? scale : setting(name)];
    }),
  );
  Object.entries(params).forEach(([name, value]) => inputs[name]?.set?.(value));

  const insert = async () => {
    await loadSequencer(context);
    if (disposed) return;

    const ends = Object.values(outputs);
    node = new AudioWorkletNode(context, SEQUENCER_PROCESSOR, {
      numberOfInputs: signals.length,
      numberOfOutputs: ends.length,
      outputChannelCount: ends.map(() => 1),
    });
    settings.forEach((value, name) => (node!.parameters.get(name)!.value = value));
    signals.forEach((name, index) => {
      if (wired.has(name)) gates.get(name)!.connect(node!, 0, index);
    });
    ends.forEach((end, index) => node!.connect(end, index));
  };
  const ready = insert();

  const dispose = () => {
    disposed = true;
    // A port to the audio thread has no origin to name.
    // oxlint-disable-next-line unicorn/require-post-message-target-origin
    node?.port.postMessage('stop');
    [...gates.values(), ...Object.values(outputs), ...(node ? [node] : [])].forEach((part) =>
      part.disconnect(),
    );
  };

  return { inputs, outputs, ready, dispose };
};
