import { saveBlob } from './save-blob.js';

type File = {
  readonly name: string;
  readonly text: string;
};

/** Saves a text file, which is JSON wherever this app writes one. */
export const download = ({ name, text }: File) =>
  saveBlob({ name, blob: new Blob([text], { type: 'application/json' }) });
