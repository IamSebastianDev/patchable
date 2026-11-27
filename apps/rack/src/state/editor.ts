import { createEditor } from '@patchable/editor';
import { openLiveAudio } from '@patchable/rack';

/** Lives as long as the app, so that a draft survives a look at the rack. */
export const editor = createEditor({ openAudio: openLiveAudio });
