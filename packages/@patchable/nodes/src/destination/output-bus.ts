import { ceilingCurve, REACH } from './ceiling-curve.js';

/** Below anything heard, and above a level that stands still. */
const DC_CUTOFF = 10;
/** The resonance of a highpass is in decibels: this much less gives none. */
const FLAT = -3;

const buses = new WeakMap<BaseAudioContext, AudioNode>();

const createBus = (context: BaseAudioContext) => {
  const sum = new GainNode(context);
  const dc = new BiquadFilterNode(context, { type: 'highpass', frequency: DC_CUTOFF, Q: FLAT });
  // A wave shaper reads from -1 to 1, so the signal is brought within it.
  const within = new GainNode(context, { gain: 1 / REACH });
  const ceiling = new WaveShaperNode(context, { curve: ceilingCurve() });
  sum.connect(dc).connect(within).connect(ceiling).connect(context.destination);

  return sum;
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
