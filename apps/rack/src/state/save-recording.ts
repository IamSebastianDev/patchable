import { saveBlob } from '@patchable/ui';

/** Downloads a recording, named after when it ended. */
export const saveRecording = (blob: Blob) => {
  // A time as it can stand in a file name: `2026-11-28 14-05-09`.
  const when = new Date().toLocaleString('sv').replaceAll(':', '-');

  saveBlob({ name: `patchable ${when}.wav`, blob });
};
