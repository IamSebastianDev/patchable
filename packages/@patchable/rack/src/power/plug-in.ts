type Options = {
  /** The modules that need power, by id. */
  readonly ids: readonly string[];
  /** Those plugged in already, which keep their headers first. */
  readonly wired: readonly string[];
  readonly headers: number;
};

/** Plugs in as many modules as there are headers for. */
export const plugIn = ({ ids, wired, headers }: Options) => {
  const kept = wired.filter((id) => ids.includes(id));
  const rest = ids.filter((id) => !kept.includes(id));

  return [...kept, ...rest].slice(0, headers);
};
