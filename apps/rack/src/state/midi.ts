import { openMidi } from '@patchable/rack';

/** The one set of MIDI devices, for the rack and the workshop alike. */
export const midi = openMidi();
