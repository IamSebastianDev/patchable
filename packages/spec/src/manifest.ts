/**
 * Describes the ports of a node type. Manifests are provided by whoever
 * implements the nodes; `spec` only reads them.
 */
export interface NodeManifest {
  readonly type: string;
  readonly inputs: Readonly<Record<string, InputPort>>;
  readonly outputs: Readonly<Record<string, OutputPort>>;
}

export type InputPort =
  | { readonly type: 'sig'; readonly gate?: boolean }
  | {
      readonly type: 'param' | 'value';
      readonly default?: number;
      readonly min?: number;
      readonly max?: number;
    }
  | { readonly type: 'enum'; readonly options: readonly string[]; readonly default?: string };

export interface OutputPort {
  readonly type: 'sig';
  readonly gate?: boolean;
}

/** Node manifests keyed by node type. */
export type ManifestRegistry = Readonly<Record<string, NodeManifest>>;
