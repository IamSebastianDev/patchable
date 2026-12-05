import type { WritableGrain } from '@grainular/grains';
import type { PortType } from '@patchable/spec';
import type { GroupModel } from './group-model.js';

/** One port of one node. A wire holds on to this object, not to a name. */
export type PortModel = {
  readonly node: NodeModel;
  readonly name: string;
  readonly role: 'source' | 'target';
  readonly type: PortType;
  readonly cv?: boolean | undefined;
};

export type NodeModel = {
  /** Fixed for the life of the object, and with it the ports and params. */
  readonly type: string;
  readonly id: WritableGrain<string>;
  readonly x: WritableGrain<number | undefined>;
  readonly y: WritableGrain<number | undefined>;
  readonly locked: WritableGrain<boolean | undefined>;
  readonly group: WritableGrain<GroupModel | undefined>;
  /** Only for a node that runs code; `undefined` is the manifest's. */
  readonly code: WritableGrain<string | undefined>;
  /** A starting value per input that can take one; `undefined` is the default. */
  readonly params: Readonly<Record<string, WritableGrain<number | string | undefined>>>;
  readonly ports: Readonly<Record<string, PortModel>>;
};
