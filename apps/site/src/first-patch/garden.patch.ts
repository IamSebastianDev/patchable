import { chimes, grundtonReverb, tnyQnt, tnyRnd } from '@patchable/modules';
import { createLessonPatch } from './create-lesson-patch';

/** Chance supplies notes, a scale gives them a home, and a resonator lets them overlap. */
export const gardenPatch = createLessonPatch({
  modules: [
    { id: 'random', spec: tnyRnd, values: { tempo: 72 } },
    { id: 'quantizer', spec: tnyQnt, values: { scale: 4 } },
    {
      id: 'chimes',
      spec: chimes,
      values: { structure: 0.3, brightness: 0.45, damping: 0.7 },
      choices: { 'voices_pick.keep': JSON.stringify({ bank: 0, at: [2, 0] }) },
    },
    { id: 'reverb', spec: grundtonReverb, values: { decay: 4, mix: 0.3 } },
  ],
  connections: [
    ['random.stepped', 'quantizer.in', 'plum'],
    ['quantizer.out', 'chimes.voct', 'plum'],
    ['random.gate', 'chimes.strum', 'mustard'],
    ['chimes.odd', 'reverb.in', 'teal'],
    ['reverb.out', 'micro.output', 'teal'],
  ],
});
