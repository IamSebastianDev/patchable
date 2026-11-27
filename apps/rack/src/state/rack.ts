import { createRack, openLiveAudio } from '@patchable/rack';
import { starter } from '../patch/starter.js';

/** Lives as long as the app, so that switching views leaves the rack as it was. */
export const rack = createRack({ patch: starter, openAudio: openLiveAudio });
