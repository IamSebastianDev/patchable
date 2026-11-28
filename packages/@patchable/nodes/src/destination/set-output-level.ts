import { outputBus } from './output-bus.js';

/** Sets how loud everything a context plays is, from 0 to 1, without a click. */
export const setOutputLevel = (context: BaseAudioContext, level: number) =>
  outputBus(context).level.gain.setTargetAtTime(level, context.currentTime, 0.01);
