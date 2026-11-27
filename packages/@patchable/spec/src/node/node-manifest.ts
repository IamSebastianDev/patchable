/**
 * Describes the ports of a node type. Whoever implements the nodes provides the
 * manifests; `spec` only reads them, which keeps it free of any Web Audio.
 */
export type NodeManifest = {
  readonly type: string;
  readonly inputs: Readonly<Record<string, InputPort>>;
  readonly outputs: Readonly<Record<string, OutputPort>>;
};

export type InputPort =
  | { readonly type: 'sig'; readonly gate?: boolean }
  | {
      readonly type: 'param' | 'value';
      readonly default?: number;
      readonly min?: number;
      readonly max?: number;
    }
  | { readonly type: 'enum'; readonly options: readonly string[]; readonly default?: string };

export type OutputPort = {
  readonly type: 'sig';
  readonly gate?: boolean;
};

/** Node manifests keyed by node type. */
export type ManifestRegistry = Readonly<Record<string, NodeManifest>>;
