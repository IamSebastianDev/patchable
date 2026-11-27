import type { Transform } from '../transform/transform.js';

/**
 * One line of the inspector, as data: what it shows, and what typing into it
 * does. Everything is text here, because that is what a form deals in.
 */
export type Field = {
  readonly name: string;
  readonly value: string;
  /** For a field that is picked from, rather than typed. */
  readonly options?: readonly string[];
  readonly write: (text: string) => Transform;
};
