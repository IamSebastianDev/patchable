import { grundtonOscillator } from '@patchable/modules';
import { createLessonPatch } from './create-lesson-patch';

/** A prepared test tone lets the reader hear the utility controls immediately. */
export const utilitiesPatch = createLessonPatch({
  modules: [{ id: 'oscillator', spec: grundtonOscillator }],
  connections: [['oscillator.sine', 'micro.output', 'teal']],
});
