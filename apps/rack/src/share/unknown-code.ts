import type { ModuleSpec } from '@patchable/spec';

const codeOf = ({ nodes }: ModuleSpec) => nodes.flatMap(({ code }) => code ?? []);

/**
 * The modules that would bring code not run here before, with that code. What a
 * module here already runs is trusted, whatever module it comes in.
 */
export const unknownCode = (brought: readonly ModuleSpec[], here: readonly ModuleSpec[]) => {
  const trusted = new Set(here.flatMap(codeOf));

  return brought.flatMap((spec) => {
    const code = codeOf(spec).filter((text) => !trusted.has(text));

    return code.length > 0 ? [{ name: spec.name, code }] : [];
  });
};
