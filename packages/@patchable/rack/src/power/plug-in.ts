type Options = {
  /** The modules that need power, by id. */
  readonly ids: readonly string[];
  /** What is in each header, from the first: a module's id, or `''`. */
  readonly wired: readonly string[];
  readonly headers: number;
  /** Whether whatever is not plugged in is given a free header. */
  readonly auto: boolean;
};

/**
 * What is in each header of a supply. Modules stay in the header they are in, for
 * as long as there is such a module and such a header.
 */
export const plugIn = ({ ids, wired, headers, auto }: Options) => {
  const kept = Array.from({ length: headers }, (_, header) => {
    const id = wired[header] ?? '';
    return ids.includes(id) ? id : '';
  });
  if (!auto) return kept;

  const waiting = ids.filter((id) => !kept.includes(id)).values();

  return kept.map((id) => id || (waiting.next().value ?? ''));
};
