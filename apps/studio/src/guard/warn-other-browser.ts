import { announceBrowser, isChrome } from '@patchable/ui';
import { preferences } from '../state/preferences.js';

/** Recommends Chrome to any other browser, once: after that it has been heard. */
export const warnOtherBrowser = async () => {
  if (isChrome() || preferences.warned()) return;

  await announceBrowser();
  preferences.warned.set(true);
};
