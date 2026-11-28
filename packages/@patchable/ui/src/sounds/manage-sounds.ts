import { openDialog } from '../dialog/open-dialog.js';
import { MANAGE } from './manage-event.js';
import type { SoundFiles } from './sound-files.js';
import { soundsDialog } from './sounds.dialog.js';

/**
 * Opens the library of sounds whenever it is asked for, wherever from, until the
 * returned function is called.
 */
export const manageSounds = (files: SoundFiles) => {
  const open = (event: Event) => {
    if (!(event instanceof CustomEvent) || event.detail !== 'sounds') return;

    void openDialog(soundsDialog, { caption: 'Sounds', props: files });
  };
  window.addEventListener(MANAGE, open);

  return () => window.removeEventListener(MANAGE, open);
};
