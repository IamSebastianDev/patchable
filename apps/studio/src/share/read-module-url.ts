import { readModule } from '@patchable/editor';

/** A linked file crosses the same validation boundary as a file chosen by hand. */
export const readModuleUrl = async (address: string, signal: AbortSignal | null = null) => {
  try {
    const url = new URL(address);
    if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Unsupported address.');

    const response = await fetch(url, { credentials: 'omit', signal });
    if (!response.ok) throw new Error('Download failed.');

    const { spec, issues } = readModule(await response.text());
    return { spec, message: issues.map(({ message }) => message).join('\n') };
  } catch {
    return { spec: undefined, message: 'The module could not be downloaded from that address.' };
  }
};
