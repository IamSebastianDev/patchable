import { readModule } from '@patchable/editor';

/**
 * Every module file in `data/modules`, which is where the repository that
 * collects them is to be checked out. A file that is not a valid module stops
 * the build, so that nothing broken is ever published.
 */
export const readModules = () =>
  Object.entries(
    import.meta.glob<string>('../data/modules/*.json', {
      query: '?raw',
      import: 'default',
      eager: true,
    }),
  ).map(([file, text]) => {
    const { spec, issues } = readModule(text);
    if (!spec) throw new Error(`${file}: ${issues.map(({ message }) => message).join(' ')}`);

    return { slug: file.slice(file.lastIndexOf('/') + 1, -'.json'.length), spec };
  });
