import { grundtonNoise, grundtonOscillator } from '@patchable/modules';
import { createLessonPatch } from './create-lesson-patch';

/** Pitched waves and unpitched noise are two raw materials for a patch. */
export const makingSoundPatch = createLessonPatch({
  modules: [
    { id: 'oscillator', spec: grundtonOscillator },
    { id: 'noise', spec: grundtonNoise },
  ],
  connections: [['oscillator.sine', 'micro.output', 'teal']],
});
