import { ceilingCurve, REACH } from './ceiling-curve.js';

/** Below anything heard, and above a level that stands still. */
const DC_CUTOFF = 10;
/** The resonance of a highpass is in decibels: this much less gives none. */
const FLAT = -3;

type Bus = {
  /** Where outputs go in. */
  readonly input: AudioNode;
  /** How loud it all is, after the ceiling, so that turning it down shapes nothing. */
  readonly level: GainNode;
};

const buses = new WeakMap<BaseAudioContext, Bus>();

const createBus = (context: BaseAudioContext): Bus => {
  const input = new GainNode(context);
  const dc = new BiquadFilterNode(context, { type: 'highpass', frequency: DC_CUTOFF, Q: FLAT });
  // A wave shaper reads from -1 to 1, so the signal is brought within it.
  const within = new GainNode(context, { gain: 1 / REACH });
  const ceiling = new WaveShaperNode(context, { curve: ceilingCurve() });
  const level = new GainNode(context);
  input.connect(dc).connect(within).connect(ceiling).connect(level).connect(context.destination);

  return { input, level };
};

/**
 * The only way to the speakers, one for a context: all outputs are summed, freed
 * of any standing level and held under a ceiling. No patch can get around it.
 */
export const outputBus = (context: BaseAudioContext) => {
  const bus = buses.get(context) ?? createBus(context);
  buses.set(context, bus);

  return bus;
};
