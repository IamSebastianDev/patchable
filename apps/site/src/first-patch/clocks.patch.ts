import {
  chimes,
  grundtonClock,
  grundtonDrum,
  grundtonMixer,
  grundtonSequencer,
} from '@patchable/modules';
import { createLessonPatch } from './create-lesson-patch';

/** Two instruments already reach the mixer; the reader supplies their shared clock. */
export const clocksPatch = createLessonPatch({
  modules: [
    { id: 'clock', spec: grundtonClock, values: { tempo: 90 } },
    { id: 'sequencer', spec: grundtonSequencer, values: { tempo: 90 } },
    { id: 'chimes', spec: chimes },
    { id: 'drum', spec: grundtonDrum },
    {
      id: 'mixer',
      spec: grundtonMixer,
      values: { level1: 0.6, level2: 0.4, level3: 0, level4: 0, main: 0.6 },
    },
  ],
  connections: [
    ['sequencer.cv', 'chimes.voct', 'plum'],
    ['sequencer.gate', 'chimes.strum', 'mustard'],
    ['chimes.odd', 'mixer.in1', 'teal'],
    ['drum.out', 'mixer.in2', 'teal'],
    ['mixer.out', 'micro.output', 'teal'],
  ],
});
