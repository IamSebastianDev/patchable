import type { NodeManifest } from '@patchable/spec';
import type { InputBinding } from './input-binding.factory.js';
import type { NodeInstance, Params } from './node-instance.factory.js';
import { processorLoader } from './processor-loader.factory.js';
import { signalInput } from './signal-input.factory.js';

type Processor = {
  /** The name it is registered under. */
  readonly name: string;
  readonly source: string;
  readonly manifest: NodeManifest;
};

/**
 * Binds a processor once, and returns the factory of its nodes. Its `sig` inputs
 * are the processor's inputs, in order; its other inputs are parameters, an
 * `enum` as the number of its option; its outputs are one channel each. A `view`
 * output is none of the processor's: what it has to show, it says. A processor with
 * no output of its own is run without one being listened to.
 *
 * A processor takes a moment to load and nodes are made at once, so both ends are
 * there from the start. Only the inputs that are wired are joined to it, so that
 * it can tell which are not.
 */
export const processorNode = ({ name, source, manifest }: Processor) => {
  const load = processorLoader(source);
  const ports = Object.entries(manifest.inputs);
  const signals = ports.flatMap(([port, { type }]) => (type === 'sig' ? [port] : []));
  const sounded = Object.entries(manifest.outputs).flatMap(([port, { type }]) =>
    type === 'sig' ? [port] : [],
  );

  return (context: BaseAudioContext, params: Params = {}): NodeInstance => {
    const gates = new Map(signals.map((port) => [port, new GainNode(context)]));
    const ends = Object.keys(manifest.outputs).map(
      (port) => [port, new GainNode(context)] as const,
    );
    const wired = new Set<string>();
    const settings = new Map<string, number>();
    let node: AudioWorkletNode | undefined;
    let disposed = false;
    // The latest the processor has said, for those that say anything.
    let latest: unknown;
    const hear = ({ data }: MessageEvent<unknown>) => (latest = data);

    const apply = (port: string, value: number) => {
      settings.set(port, value);
      const param = node?.parameters.get(port);
      if (param) param.value = value;
    };

    const bindings = ports.map(([port, input]): [string, InputBinding] => {
      if (input.type === 'sig') {
        const { connect } = signalInput(gates.get(port)!);
        const join = (from: AudioNode) => {
          wired.add(port);
          connect(from);
        };

        return [port, { connect: join }];
      }
      if (input.type === 'enum') {
        return [port, { set: (value) => apply(port, input.options.indexOf(String(value))) }];
      }

      // A wire from a knob carries no signal, as its setter does the work.
      return [port, { set: (value) => apply(port, Number(value)), connect: () => undefined }];
    });
    const inputs = Object.fromEntries(bindings);

    ports.forEach(([port, input]) => {
      const initial = params[port] ?? ('default' in input ? input.default : undefined);
      if (initial !== undefined) inputs[port]!.set?.(initial);
    });

    const insert = async () => {
      await load(context);
      if (disposed) return;

      node = new AudioWorkletNode(context, name, {
        numberOfInputs: signals.length,
        numberOfOutputs: sounded.length,
        outputChannelCount: sounded.map(() => 1),
      });
      node.port.addEventListener('message', hear);
      // A port listened to this way holds its messages back until it is started.
      node.port.start();
      settings.forEach((value, port) => (node!.parameters.get(port)!.value = value));
      signals.forEach((port, index) => {
        if (wired.has(port)) gates.get(port)!.connect(node!, 0, index);
      });
      sounded.forEach((port, index) => node!.connect(new Map(ends).get(port)!, index));
    };
    const ready = insert();

    const dispose = () => {
      disposed = true;
      // A port to the audio thread has no origin to name.
      // oxlint-disable-next-line unicorn/require-post-message-target-origin
      node?.port.postMessage('stop');
      [...gates.values(), ...ends.map(([, end]) => end), ...(node ? [node] : [])].forEach((part) =>
        part.disconnect(),
      );
    };

    return { inputs, outputs: Object.fromEntries(ends), ready, view: () => latest, dispose };
  };
};
