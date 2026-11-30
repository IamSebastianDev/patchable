import { readModule } from '@patchable/editor';
import { mayRun } from './may-run.js';

/**
 * Whether the module in a file may go to the workshop. A file that is no module
 * brings nothing, and is left to the editor to refuse.
 */
export const mayImport = async (text: string) => {
  const { spec } = readModule(text);

  return spec ? mayRun([spec]) : true;
};
