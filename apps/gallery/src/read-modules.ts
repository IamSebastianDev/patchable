import { moduleFile, readModule } from '@patchable/editor';
import { standardModules } from '@patchable/modules';

/** The rack's module definitions in the same file format the workshop opens. */
export const readModules = () => {
  const slugs = new Set<string>();

  return standardModules.map((definition) => {
    const file = moduleFile(definition);
    const slug = file.name.slice(0, -'.json'.length);
    const { spec, issues } = readModule(file.text);

    if (!spec) throw new Error(`${file.name}: ${issues.map(({ message }) => message).join(' ')}`);
    if (slugs.has(slug)) throw new Error(`Duplicate gallery module slug: ${slug}`);
    slugs.add(slug);

    return { slug, spec, file };
  });
};
