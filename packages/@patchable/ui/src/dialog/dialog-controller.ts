/** What a dialog is opened with, and the one way out of it. */
export type DialogController<T, R> = {
  readonly props: T;
  readonly caption: string;
  /** Settles the dialog with an answer, or `null` for none. Only once. */
  readonly close: (value: R | null) => void;
};
