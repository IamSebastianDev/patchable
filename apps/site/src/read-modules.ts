import { moduleFile, readModule } from '@patchable/editor';
import { standardModules } from '@patchable/modules';
import { readCommunityFiles } from './read-community-files';

/** Both catalogs use the same validated file format the Workshop opens. */
export const readModules = () => {
  const slugs = new Set<string>();
  const names = new Set<string>();
  const files = [
    ...standardModules.map((definition) => ({
      file: moduleFile(definition),
      contributed: false,
    })),
    ...readCommunityFiles('modules').map((file) => ({ file, contributed: true })),
  ];

  return files.map(({ file, contributed }) => {
    const slug = file.name.slice(0, -'.json'.length);
    const { spec, issues } = readModule(file.text);

    if (!spec) throw new Error(`${file.name}: ${issues.map(({ message }) => message).join(' ')}`);
    if (slugs.has(slug)) throw new Error(`Duplicate site module slug: ${slug}`);
    const identity = spec.id;
    if (names.has(identity)) throw new Error(`Duplicate module name: ${spec.name}`);
    slugs.add(slug);
    names.add(identity);

    return { slug, spec, file, contributed };
  });
};
