/** A sound, mono. */
export type Sample = {
  readonly name: string;
  readonly data: Float32Array;
  /** Samples to a second. */
  readonly rate: number;
};

/** The sounds there are to play. Kept by whoever can keep them; a test can be one. */
export type SampleStore = {
  readonly list: () => readonly { readonly id: string; readonly name: string }[];
  readonly read: (id: string) => Promise<Sample | undefined>;
  /** Keeps a sound, and answers with what it is known by. */
  readonly add: (sample: Sample, id?: string) => Promise<string>;
  /** Told when sounds come or go, until the returned function is called. */
  readonly watch: (changed: () => void) => () => void;
};
