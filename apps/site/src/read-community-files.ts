import { readdirSync, readFileSync } from 'node:fs';

type Collection = 'modules' | 'patches';

/** Read the contribution directories directly: a JSON-only PR needs no registry. */
export const readCommunityFiles = (collection: Collection) => {
  const directory = new URL(`../../../community/${collection}/`, import.meta.url);
  const pattern = {
    modules: /^[a-z0-9]+(?:-[a-z0-9]+)*\.json$/,
    patches: /^[a-z0-9]+(?:-[a-z0-9]+)*\.patch\.json$/,
  }[collection];

  return readdirSync(directory)
    .filter((name) => name.endsWith('.json'))
    .toSorted()
    .map((name) => {
      if (!pattern.test(name)) throw new Error(`Invalid community ${collection} filename: ${name}`);

      return { name, text: readFileSync(new URL(name, directory), 'utf8') };
    });
};
