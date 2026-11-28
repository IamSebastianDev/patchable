/** What went wrong with the code of a node. */
export type Fault = {
  readonly message: string;
  /** Which of its lines, from 1, where that can be told. */
  readonly line?: number | undefined;
};
