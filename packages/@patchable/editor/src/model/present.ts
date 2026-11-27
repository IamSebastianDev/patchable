/** Leaves out what has no value, as a spec does with an optional field. */
export const present = <T extends Record<string, unknown>>(fields: T) =>
  // Filtering entries loses their types; this is the one place that says them again.
  // oxlint-disable-next-line typescript/no-unsafe-type-assertion
  Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined)) as {
    [K in keyof T]: Exclude<T[K], undefined>;
  };
