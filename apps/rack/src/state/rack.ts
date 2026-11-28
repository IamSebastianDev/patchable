import { createRack, openLiveAudio } from '@patchable/rack';
import { starter } from '../patch/starter.js';
import { fromKept } from './from-kept.js';
import { midi } from './midi.js';
import { samples } from './samples.js';
import { saveRecording } from './save-recording.js';
import { working } from './working.js';

/** Lives as long as the app, so that switching views leaves the rack as it was. */
export const rack = createRack({
  patch: working ? fromKept(working.rack) : starter,
  openAudio: openLiveAudio,
  midi,
  samples,
  onRecorded: saveRecording,
});
