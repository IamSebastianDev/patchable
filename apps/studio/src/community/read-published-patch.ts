import { readPatchFile } from '../storage/patch-file.js';

type Options = {
  readonly file: string;
  readonly origin: string;
  readonly signal?: AbortSignal;
};

/** Reading a published file neither saves it nor loads any module definitions. */
export const readPublishedPatch = async ({ file, origin, signal }: Options) => {
  const response = await fetch(new URL(`/downloads/patches/${file}`, origin), {
    credentials: 'omit',
    signal: signal ?? null,
  });
  if (!response.ok) throw new Error('The community patch could not be downloaded.');
  const read = readPatchFile(await response.text());
  if (!read) throw new Error('The downloaded file is not a patch.');
  return read;
};
