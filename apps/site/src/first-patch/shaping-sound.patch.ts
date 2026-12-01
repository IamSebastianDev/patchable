import { grundtonFilter, grundtonLfo, grundtonOscillator } from '@patchable/modules';
import { createLessonPatch } from './create-lesson-patch';

/** A second, much slower oscillator turns the filter for us. */
export const shapingSoundPatch = createLessonPatch({
  modules: [
    { id: 'oscillator', spec: grundtonOscillator, values: { freq: 130.81 } },
    {
      id: 'filter',
      spec: grundtonFilter,
      values: { cutoff: 600, res: 0.45, amount: 0 },
    },
    { id: 'lfo', spec: grundtonLfo, values: { rate: 0.15 } },
  ],
  connections: [
    ['oscillator.saw', 'filter.in', 'teal'],
    ['filter.out', 'micro.output', 'teal'],
    ['lfo.slow', 'filter.cv', 'plum'],
  ],
});
