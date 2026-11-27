import type { Transform } from '../transform/transform.js';

/** Something typed text must satisfy before it is written to the module. */
export type Rule = {
  readonly message: string;
  readonly passes: (text: string) => boolean;
};

/**
 * One line of the inspector, as data: what it shows, and what typing into it
 * does. Everything is text here, because that is what a form deals in.
 */
export type Field = {
  readonly name: string;
  readonly value: string;
  /** For a field that is picked from, rather than typed. */
  readonly options?: readonly string[];
  readonly rules?: readonly Rule[];
  readonly write: (text: string) => Transform;
};
