/**
 * Describes the ports of a node type. Whoever implements the nodes provides the
 * manifests; `spec` only reads them, which keeps it free of any Web Audio.
 */
export type NodeManifest = {
  readonly type: string;
  /** How many mA a module draws for having one of these. */
  readonly draw?: number;
  /** For a node that runs code of its own: what it runs until given another. */
  readonly code?: { readonly default: string };
  readonly inputs: Readonly<Record<string, InputPort>>;
  readonly outputs: Readonly<Record<string, OutputPort>>;
};

export type InputPort =
  | { readonly type: 'sig'; readonly gate?: boolean }
  // A recording to read, from whatever holds one.
  | { readonly type: 'sound' }
  | {
      readonly type: 'param' | 'value';
      // For a value: a signal wired to it adds to it, in its own units, and the
      // sum is held within `min` and `max`, where it has them.
      readonly cv?: boolean;
      readonly default?: number;
      readonly min?: number;
      readonly max?: number;
    }
  | { readonly type: 'enum'; readonly options: readonly string[]; readonly default?: string };

export type OutputPort =
  | { readonly type: 'sig'; readonly gate?: boolean }
  // Shown by a display, and no signal.
  | { readonly type: 'view' }
  // A recording others may read.
  | { readonly type: 'sound' };

/** Node manifests keyed by node type. */
export type ManifestRegistry = Readonly<Record<string, NodeManifest>>;
