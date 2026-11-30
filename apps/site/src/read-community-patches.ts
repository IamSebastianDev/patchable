import { PatchFileSchema } from '@patchable/spec';
import * as v from 'valibot';
import { readCommunityFiles } from './read-community-files';
import { readModules } from './read-modules';

/** Validate exports and dependencies before making contributed patches downloadable. */
export const readCommunityPatches = () => {
  const known = new Set(readModules().map(({ spec }) => spec.name));

  return readCommunityFiles('patches').map((file) => {
    const patch = v.parse(PatchFileSchema, JSON.parse(file.text));
    const missing = Object.values(patch.modules).filter((name) => !known.has(name));
    if (missing.length > 0) throw new Error(`${file.name}: unknown modules: ${missing.join(', ')}`);

    return file;
  });
};
