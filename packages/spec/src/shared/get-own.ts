/**
 * Looks up a key that may come from untrusted input. Plain indexing would also
 * find inherited members such as `constructor`.
 */
export const getOwn = <T>(record: Readonly<Record<string, T>>, key: string) =>
  Object.hasOwn(record, key) ? record[key] : undefined;
