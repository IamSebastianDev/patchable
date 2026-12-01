import { grundtonOscillator, tnyQnt, tnyRnd } from '@patchable/modules';
import { createLessonPatch } from './create-lesson-patch';

/** Start with untuned random pitch; the reader inserts the quantizer into its CV path. */
export const quantizingPatch = createLessonPatch({
  modules: [
    { id: 'random', spec: tnyRnd, values: { tempo: 90 } },
    { id: 'quantizer', spec: tnyQnt, values: { scale: 4 } },
    { id: 'oscillator', spec: grundtonOscillator, values: { freq: 130.81 } },
  ],
  connections: [
    ['random.stepped', 'oscillator.voct', 'plum'],
    ['oscillator.tri', 'micro.output', 'teal'],
  ],
});
