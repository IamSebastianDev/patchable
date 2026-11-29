import type { Fault, NodeManifest } from '@patchable/spec';
import type { InputBinding } from './input-binding.factory.js';
import type { NodeInstance, Params } from './node-instance.factory.js';
import type { Prepared } from './prepared.js';
import { processorLoader } from './processor-loader.factory.js';
import { signalInput } from './signal-input.factory.js';
import { soundIds } from './sound-ids.js';

/** What a processor with code says of it: what is wrong, or that nothing is. */
type Report = { readonly kind: 'fault'; readonly fault: Fault | undefined };

const isReport = (told: unknown): told is Report =>
  typeof told === 'object' && told !== null && 'kind' in told && told.kind === 'fault';

/** What a processor with code says of what it wants kept. */
type Kept = { readonly kind: 'keep'; readonly keep: string };

const isKept = (told: unknown): told is Kept =>
  typeof told === 'object' && told !== null && 'kind' in told && told.kind === 'keep';

/** What a node adds on the main thread to what its processor does. */
export type Extension = Pick<NodeInstance, 'view' | 'choose' | 'chosen' | 'dispose'> & {
  /** Takes what the processor says. */
  readonly hear: (told: unknown) => void;
};

/** Tells the processor something, once there is one to tell. */
export type Send = (message: unknown) => void;

type Processor = {
  /** The name it is registered under. */
  readonly name: string;
  readonly source: string;
  readonly manifest: NodeManifest;
  /** For one with code: makes it ready, here, before the processor gets it. */
  readonly prepare?: (code: string) => Prepared;
  /**
   * For one that does more than process. It is run whether or not it is listened
   * to, as it may have something to take in or to show.
   */
  readonly extend?: (context: BaseAudioContext, send: Send) => Extension;
  /** For one with something to keep with the rack, as one with code may. */
  readonly keeps?: boolean;
};

const asWritten = (code: string): Prepared => ({ code });

/**
 * Binds a processor once, and returns the factory of its nodes. Its `sig` inputs
 * are the processor's inputs, in order; its other inputs are parameters, an
 * `enum` as the number of its option; its outputs are one channel each. A `view`
 * output is none of the processor's: what it has to show, it says. A processor with
 * no output of its own is run without one being listened to.
 *
 * A node whose manifest has `code` hands it to the processor, which says when
 * something is wrong with it. It is run whether or not it is listened to, as it
 * may have something to show or to say without a cable on it.
 *
 * A `sound` output is an id the processor keeps a recording under, in the scope
 * every processor of a context shares; a `sound` input is told that id.
 *
 * A processor takes a moment to load and nodes are made at once, so both ends are
 * there from the start. Only the inputs that are wired are joined to it, so that
 * it can tell which are not.
 */
export const processorNode = (options: Processor) => {
  const { name, source, manifest, prepare = asWritten, extend, keeps = false } = options;
  const load = processorLoader(source);
  const ports = Object.entries(manifest.inputs);
  const signals = ports.flatMap(([port, { type }]) => (type === 'sig' ? [port] : []));
  const sounded = Object.entries(manifest.outputs).flatMap(([port, { type }]) =>
    type === 'sig' ? [port] : [],
  );
  const ranges = ports.flatMap(([port, input]) =>
    // One without a range may be anything, as a knob of no known kind may.
    'cv' in input && input.cv && input.min !== undefined && input.max !== undefined
      ? [[port, input.min, input.max]]
      : [],
  );
  const held = Object.entries(manifest.outputs).flatMap(([port, { type }]) =>
    type === 'sound' ? [port] : [],
  );
  // What holds or reads a sound has to run, whether or not it is heard.
  const shares = held.length > 0 || ports.some(([, { type }]) => type === 'sound');

  return (context: BaseAudioContext, params: Params = {}, code?: string): NodeInstance => {
    const gates = new Map(signals.map((port) => [port, new GainNode(context)]));
    const ends = Object.keys(manifest.outputs).map(
      (port) => [port, new GainNode(context)] as const,
    );
    const wired = new Set<string>();
    // What the signals added to a value gather in, until there is a processor.
    const added = new Map<string, GainNode>();
    const settings = new Map<string, number>();
    let node: AudioWorkletNode | undefined;
    let disposed = false;
    // What there was to tell before there was anyone to tell it to.
    let waiting: readonly unknown[] = [];
    const send: Send = (message) => {
      if (!node) return void (waiting = [...waiting, message]);

      // A port to the audio thread has no origin to name.
      // oxlint-disable-next-line unicorn/require-post-message-target-origin
      node.port.postMessage(message);
    };
    const extension = extend?.(context, send);
    // The latest the processor has said, for those that say anything.
    let latest: unknown;
    // What the processor says is wrong, and why code never reached it: apart, as
    // what it says of older code may arrive after.
    let thrown: Fault | undefined;
    let unreadable: Fault | undefined;
    // What a processor that keeps something keeps, as written: what it last was, what it was
    // last given from outside, and what it has said that nobody has asked for yet.
    let kept: string | undefined;
    let given: string | undefined;
    let unasked: string | undefined;
    const hear = ({ data }: MessageEvent<unknown>) => {
      if (extension) return extension.hear(data);
      if (isKept(data)) return void (unasked = kept = data.keep);
      if (isReport(data)) return ({ fault: thrown } = data);

      latest = data;
    };
    // The code as written, and the latest of it that could be made ready.
    let written: string | undefined;
    let compiled: Prepared = {};
    // Whether something is patched to each signal input, in their order.
    let patched = signals.map(() => false);
    // Only what is heard is run: this hears a node, and lets nothing through.
    const runs = manifest.code !== undefined || extension !== undefined || shares || keeps;
    const unheard = runs ? new GainNode(context, { gain: 0 }) : undefined;
    unheard?.connect(context.destination);
    const soundId = held.length > 0 ? crypto.randomUUID() : undefined;
    held.forEach((port) => soundIds.set(new Map(ends).get(port)!, soundId!));
    // The sound this reads, once something is wired to it.
    let linked: string | undefined;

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
      if (input.type === 'sound') {
        const link = (from: AudioNode) => {
          linked = soundIds.get(from);
          send({ link: linked });
        };

        return [port, { connect: link }];
      }
      if (input.type === 'enum') {
        return [port, { set: (value) => apply(port, input.options.indexOf(String(value))) }];
      }

      // A wire from a knob carries no signal, as its setter does the work. A signal
      // wired to a value that takes CV is added to it.
      const connect = (from: AudioNode) => {
        if (!('cv' in input) || !input.cv) return;

        const gathered = added.get(port) ?? new GainNode(context);
        added.set(port, gathered);
        from.connect(gathered);
      };

      return [port, { set: (value) => apply(port, Number(value)), connect }];
    });
    const inputs = Object.fromEntries(bindings);

    ports.forEach(([port, input]) => {
      const initial = params[port] ?? ('default' in input ? input.default : undefined);
      if (initial !== undefined) inputs[port]!.set?.(initial);
    });

    // Code that cannot be made ready leaves what was running.
    const rewrite = (next: string | undefined) => {
      const text = next ?? manifest.code?.default;
      if (text === undefined || text === written) return;

      written = text;
      const ready = prepare(text);
      ({ fault: unreadable } = ready);
      if (ready.code === undefined) return;

      compiled = ready;
      // A port to the audio thread has no origin to name.
      // oxlint-disable-next-line unicorn/require-post-message-target-origin
      node?.port.postMessage(compiled);
    };
    rewrite(code);

    const insert = async () => {
      await load(context);
      if (disposed) return;

      // One that only shares a sound has an output all the same, to be run by.
      const outputCount = sounded.length || (shares ? 1 : 0);
      node = new AudioWorkletNode(context, name, {
        numberOfInputs: signals.length,
        numberOfOutputs: outputCount,
        outputChannelCount: Array.from({ length: outputCount }, () => 1),
        // Goes along, so that it is there from the first sample.
        processorOptions: { ...compiled, patched, soundId, linked, keep: kept, ranges },
      });
      node.port.addEventListener('message', hear);
      // A port listened to this way holds its messages back until it is started.
      node.port.start();
      waiting.forEach(send);
      waiting = [];
      settings.forEach((value, port) => (node!.parameters.get(port)!.value = value));
      signals.forEach((port, index) => {
        if (wired.has(port)) gates.get(port)!.connect(node!, 0, index);
      });
      added.forEach((gathered, port) => gathered.connect(node!.parameters.get(port)!));
      sounded.forEach((port, index) => node!.connect(new Map(ends).get(port)!, index));
      if (unheard) node.connect(unheard);
    };
    const ready = insert();

    const dispose = () => {
      disposed = true;
      extension?.dispose();
      // A port to the audio thread has no origin to name.
      // oxlint-disable-next-line unicorn/require-post-message-target-origin
      node?.port.postMessage('stop');
      [...gates.values(), ...added.values(), ...ends.map(([, end]) => end), node, unheard].forEach(
        (part) => part?.disconnect(),
      );
    };

    const tellPatched = (now: Readonly<Record<string, boolean>>) => {
      patched = signals.map((port) => now[port] ?? false);
      // A port to the audio thread has no origin to name.
      // oxlint-disable-next-line unicorn/require-post-message-target-origin
      node?.port.postMessage({ patched });
    };
    const choose = (item: string, value: string) => {
      // Only a change from outside is one: the same again is not to undo what the
      // code has kept since.
      if (item !== 'keep' || value === given) return;

      given = value;
      if (value === kept) return;

      kept = value;
      // A port to the audio thread has no origin to name.
      // oxlint-disable-next-line unicorn/require-post-message-target-origin
      node?.port.postMessage({ keep: value });
    };
    const chosen = () => {
      if (unasked === undefined) return undefined;

      given = unasked;
      unasked = undefined;

      return { item: 'keep', value: given };
    };
    const coded = manifest.code && { rewrite, tellPatched, fault: () => unreadable ?? thrown };
    const keeping = (coded || keeps) && { choose, chosen };
    const outputs = Object.fromEntries(ends);

    const extended = extension && {
      view: extension.view!,
      choose: extension.choose!,
      chosen: extension.chosen!,
    };

    return {
      inputs,
      outputs,
      ready,
      view: () => latest,
      ...coded,
      ...keeping,
      ...extended,
      dispose,
    };
  };
};
