import type { KeptRack, ModuleSpec } from '@patchable/spec';

type Options = {
  readonly rack: KeptRack;
  readonly names: Readonly<Record<string, string>>;
  readonly here: readonly { readonly source: string; readonly spec: ModuleSpec }[];
  readonly published: readonly {
    readonly id: string;
    readonly name: string;
    readonly file: string;
  }[];
  readonly origin: string;
};

/** Availability is resolved without downloading any definition. */
export const patchModules = ({ rack, names, here, published, origin }: Options) =>
  [...new Set(rack.modules.map(({ source }) => source))].map((source) => {
    const identity = names[source] ?? source;
    const exact = here.find((module) => module.source === source);
    const matches = here.filter(({ spec }) => spec.id === identity);
    const spec =
      exact?.spec ??
      (!source.startsWith('builtin:') && matches.length === 1 ? matches[0]?.spec : undefined);
    const offered = published.find(({ id }) => id === identity);

    return {
      source,
      name: spec?.name ?? offered?.name ?? identity,
      count: rack.modules.filter((module) => module.source === source).length,
      spec,
      download: offered ? new URL(`/downloads/${offered.file}`, origin).href : undefined,
    };
  });
