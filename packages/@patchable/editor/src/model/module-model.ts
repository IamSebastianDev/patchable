import type { WritableGrain } from '@grainular/grains';
import type { Color, Finish, ModuleCategory, ModuleHeight } from '@patchable/spec';
import type { ControlModel, WiredModel } from './control-model.js';
import type { NodeModel, PortModel } from './node-model.js';

/** What a wire can end on: a control of the panel, or a port of a node. */
export type EndModel = WiredModel | PortModel;

/** A wire never changes. Moving one end of it makes another wire. */
export type WireModel = {
  readonly from: EndModel;
  readonly to: EndModel;
};

/**
 * A module being edited. Its objects keep their identity for as long as the thing
 * they stand for exists, and change through their grains. The lists change only
 * when something is added or removed.
 */
export type ModuleModel = {
  readonly id: WritableGrain<string>;
  readonly name: WritableGrain<string>;
  readonly label: WritableGrain<string | undefined>;
  readonly description: WritableGrain<string | undefined>;
  readonly manual: WritableGrain<string | undefined>;
  readonly category: WritableGrain<ModuleCategory | undefined>;
  readonly tags: WritableGrain<string[] | undefined>;
  readonly creator: WritableGrain<string>;
  readonly hp: WritableGrain<number | undefined>;
  readonly color: WritableGrain<Color | undefined>;
  readonly finish: WritableGrain<Finish | undefined>;
  readonly height: WritableGrain<ModuleHeight | undefined>;
  readonly controls: WritableGrain<ControlModel[]>;
  readonly nodes: WritableGrain<NodeModel[]>;
  readonly wires: WritableGrain<WireModel[]>;
};
