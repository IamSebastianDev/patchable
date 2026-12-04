import { PatchCatalogSchema, PatchFileSchema } from '@patchable/spec';
import * as v from 'valibot';
import { readCommunityPatches } from './read-community-patches';
import { readModules } from './read-modules';

/** Git is read during the build; the Studio only needs these published files. */
export const patchCatalog = () =>
  v.parse(PatchCatalogSchema, {
    patches: readCommunityPatches().map(({ name: file, text }) => {
      const {
        sounds: _sounds,
        patchable: _patchable,
        version: _version,
        ...patch
      } = v.parse(PatchFileSchema, JSON.parse(text));
      return Object.assign(patch, { file });
    }),
    modules: readModules().map(({ spec: { id, name }, file }) => ({ id, name, file: file.name })),
  });
