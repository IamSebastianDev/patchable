const isRecord = (value: unknown): value is Readonly<Record<string, unknown>> =>
  typeof value === 'object' && value !== null;

/**
 * Reads a module written to an earlier shape as it was meant: `label` was called
 * `title`, and a module could name a `light`, which now each part does.
 */
export const upgradeSpec = (spec: unknown) => {
  if (!isRecord(spec)) return spec;

  const { title, light: _dropped, ...rest } = spec;

  return title === undefined ? rest : { ...rest, label: title };
};
