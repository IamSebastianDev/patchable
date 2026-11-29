import type { NodeFactory } from '../instance/node-instance.factory.js';
import { signalInput } from '../instance/signal-input.factory.js';
import { reverb } from './reverb.manifest.js';

/** The echo of a room, made up: noise that dies away by 60 dB. */
const tail = (context: BaseAudioContext, seconds: number) => {
  const length = Math.round(seconds * context.sampleRate);
  const buffer = new AudioBuffer({ length, sampleRate: context.sampleRate });
  buffer.copyToChannel(
    Float32Array.from(
      { length },
      (_, index) => (Math.random() * 2 - 1) * Math.exp((-6.9 * index) / length),
    ),
    0,
  );

  return buffer;
};

export const createReverb: NodeFactory = (context, params = {}) => {
  const input = new GainNode(context);
  const dry = new GainNode(context);
  const wet = new GainNode(context);
  const out = new GainNode(context);
  input.connect(dry).connect(out);
  wet.connect(out);

  let room: ConvolverNode | undefined;
  let length: number | undefined;

  // To a tenth of a second, so that a turning knob does not make a room a time.
  const decay = (value: number | string) => {
    const seconds = Math.round(Number(value) * 10) / 10;
    if (seconds === length) return;

    length = seconds;
    input.disconnect();
    input.connect(dry);
    room?.disconnect();
    room = new ConvolverNode(context, { buffer: tail(context, seconds) });
    input.connect(room).connect(wet);
  };
  // How wet it is: what is set and what is added, held from none to all, opens the
  // wet side and shuts the dry one as far.
  const amount = new ConstantSourceNode(context);
  const within = new WaveShaperNode(context, { curve: new Float32Array([0, 0, 1]) });
  const against = new GainNode(context, { gain: -1 });
  wet.gain.value = 0;
  dry.gain.value = 1;
  amount.connect(within).connect(wet.gain);
  within.connect(against).connect(dry.gain);
  amount.start();

  const mix = (value: number | string) => {
    amount.offset.value = Number(value);
  };

  decay(params['decay'] ?? reverb.inputs.decay.default);
  mix(params['mix'] ?? reverb.inputs.mix.default);

  const dispose = () => {
    amount.disconnect();
    [input, dry, wet, out, room!, within, against].forEach((part) => part.disconnect());
  };

  return {
    inputs: {
      in: signalInput(input),
      // Wires from knobs carry no signal, as their setters do the work.
      decay: { set: decay, connect: () => undefined },
      mix: { set: mix, connect: (source) => void source.connect(within) },
    },
    outputs: { out },
    dispose,
  };
};
