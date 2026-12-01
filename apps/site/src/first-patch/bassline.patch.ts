import {
  grundtonAmp,
  grundtonEnvelope,
  grundtonFilter,
  grundtonOscillator,
  grundtonSequencer,
} from '@patchable/modules';
import { createLessonPatch } from './create-lesson-patch';

const notes = [0, 0, 12, 0, 3, 10, 0, 7];
const phrase = Object.fromEntries(
  notes.flatMap((note, index) => [
    [`step${index + 1}`, note],
    [`on${index + 1}`, index === 3 || index === 6 ? 0 : 1],
  ]),
);

/** The same envelope plucks the loudness and opens the filter on each note. */
export const basslinePatch = createLessonPatch({
  modules: [
    {
      id: 'sequencer',
      spec: grundtonSequencer,
      values: { ...phrase, tempo: 100 },
    },
    { id: 'oscillator', spec: grundtonOscillator, values: { freq: 65.41 } },
    {
      id: 'filter',
      spec: grundtonFilter,
      values: { cutoff: 220, res: 0.5, amount: 3200 },
    },
    {
      id: 'envelope',
      spec: grundtonEnvelope,
      values: { attack: 0.003, decay: 0.16, sustain: 0, release: 0.12 },
    },
    { id: 'amp', spec: grundtonAmp, values: { cv_1: 0 } },
  ],
  connections: [
    ['oscillator.saw', 'filter.in', 'teal'],
    ['filter.out', 'amp.in_1', 'teal'],
    ['amp.out_1', 'micro.output', 'teal'],
    ['sequencer.cv', 'oscillator.voct', 'plum'],
    ['sequencer.gate', 'envelope.gate', 'mustard'],
    ['envelope.out', 'amp.cv_in_1', 'plum'],
    ['envelope.out', 'filter.cv', 'plum'],
  ],
});
