import { instantiate, patch } from '@patchable/runtime';
import { oscillator } from '../../src/oscillator/oscillator.js';
import { output } from '../../src/output/output.js';
import { offline } from './offline.js';

/** An output module with two oscillators beside it, tuned apart. */
export const rig = () => {
  const context = offline();
  const speakers = instantiate(output, context);
  const low = instantiate(oscillator, context);
  const high = instantiate(oscillator, context);

  low.set('tune', 220);
  high.set('tune', 880);

  const into = (jack: string) => (source: typeof low) =>
    patch({ from: { module: source, jack: 'out' }, to: { module: speakers, jack } });

  return { context, speakers, low, high, left: into('l'), right: into('r') };
};
