/** All in cents and hertz at full strain. These are to be tuned by ear. */
const FLAT = 60;
const WOBBLES = [
  { rate: 5.3, depth: 14 },
  { rate: 0.7, depth: 22 },
] as const;
/** How long a change takes to settle, in seconds. */
const SETTLE = 0.3;

/**
 * The sound of too little power, as a signal in cents: pitch that sags flat and
 * wobbles, at two rates that do not line up. Silent until there is strain.
 */
export const createBrownout = (context: BaseAudioContext) => {
  const output = new GainNode(context);
  const sag = new ConstantSourceNode(context, { offset: 0 });
  sag.connect(output);
  sag.start();

  const wobbles = WOBBLES.map(({ rate, depth }) => {
    const wave = new OscillatorNode(context, { frequency: rate });
    const amount = new GainNode(context, { gain: 0 });
    wave.connect(amount).connect(output);
    wave.start();

    return { wave, amount, depth };
  });

  // While nothing is running yet there is nothing to glide from.
  const approach = (param: AudioParam, value: number) => {
    if (context.state === 'running') {
      param.setTargetAtTime(value, context.currentTime, SETTLE);
      return;
    }

    param.value = value;
  };

  const strain = (amount: number) => {
    approach(sag.offset, -FLAT * amount);
    wobbles.forEach((wobble) => approach(wobble.amount.gain, wobble.depth * amount));
  };

  const dispose = () => {
    sag.stop();
    wobbles.forEach(({ wave }) => wave.stop());
    output.disconnect();
  };

  return { output, strain, dispose };
};
