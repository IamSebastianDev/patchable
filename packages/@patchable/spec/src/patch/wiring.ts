/**
 * What is plugged into what: for each supply, by its id, what is in each of its
 * headers, a module's id or `''`.
 */
export type Wiring = Readonly<Record<string, readonly string[]>>;
