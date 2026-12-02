import type { KeptRack } from '../storage/rack-schema.js';

type Asked = {
  readonly rack: KeptRack;
  /** What the modules of the rack are called, by their source. */
  readonly names: Readonly<Record<string, string>>;
  /** The modules there are here. */
  readonly here: readonly {
    readonly source: string;
    readonly spec: { readonly name: string; readonly id: string };
  }[];
};

/**
 * A rack from elsewhere, made of the modules that are here. Each is taken by its
 * source, and failing that by its name, as a module of someone's own is known
 * here by another. What is not here is left out, and named in `missing`. Cables
 * to it are left to the rack, which drops what has nowhere to go.
 */
export const foundHere = ({ rack, names, here }: Asked) => {
  const sources = new Set(here.map(({ source }) => source));
  const nameOf = (source: string) => names[source] ?? source.replace(/^builtin:/, '');
  const sourceHere = (source: string) => {
    if (sources.has(source)) return source;
    if (source.startsWith('builtin:')) return undefined;
    const matches = here.filter(({ spec }) => spec.id === nameOf(source));
    return matches.length === 1 ? matches[0]?.source : undefined;
  };

  const sought = rack.modules.map((module) => ({ module, source: sourceHere(module.source) }));
  const modules = sought.flatMap(({ module, source }) => (source ? [{ ...module, source }] : []));
  const missing = [
    ...new Set(sought.flatMap(({ module, source }) => (source ? [] : [nameOf(module.source)]))),
  ];

  // A header whose module is not here is left empty, in its place.
  const ids = new Set(modules.map(({ id }) => id));
  const fed = (headers: readonly string[]) => headers.map((id) => (ids.has(id) ? id : ''));
  const wired = Array.isArray(rack.wired)
    ? fed(rack.wired)
    : rack.wired &&
      Object.fromEntries(
        Object.entries(rack.wired)
          .filter(([supply]) => ids.has(supply))
          .map(([supply, headers]) => [supply, fed(headers)]),
      );

  return { rack: { ...rack, modules, ...(wired && { wired }) }, missing };
};
