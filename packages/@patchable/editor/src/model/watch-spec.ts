import { combined, derived, flattened, type Grain } from '@grainular/grains';
import type { ControlModel } from './control-model.js';
import type { ModuleModel } from './module-model.js';
import type { NodeModel } from './node-model.js';
import { toSpec } from './to-spec.js';

/** Grains are the only functions a model holds. */
const isGrain = (value: unknown): value is Grain => typeof value === 'function';

/** Every grain held by a control or a node. */
const grainsOf = (item: ControlModel | NodeModel) => Object.values(item).filter(isGrain);

const controlGrains = (control: ControlModel) => grainsOf(control);
const nodeGrains = (node: NodeModel) => [...grainsOf(node), ...Object.values<Grain>(node.params)];

/**
 * Follows the grains of whatever is in a list right now. When something is added
 * or removed it lets go of the old grains and takes up the new ones.
 */
const within = <T>(list: Grain<T[]>, of: (item: T) => Grain[]) =>
  flattened(derived(list, (items) => combined(items.flatMap(of))));

/**
 * The spec of a model, kept current. It is read-only: the model is what changes.
 * Grains are not batched, so a change of several fields is seen one at a time.
 */
export const watchSpec = (model: ModuleModel) => {
  const { name, label, description, category, creator, hp, color, finish, controls, nodes, wires } =
    model;
  const { height, tags } = model;

  const changes = combined([
    model.id,
    name,
    label,
    description,
    model.manual,
    category,
    tags,
    creator,
    hp,
    color,
    finish,
    height,
    // Renames reach the wires and normals too: their ends are in these lists.
    within(controls, controlGrains),
    within(nodes, nodeGrains),
    wires,
  ]);

  return derived(changes, () => toSpec(model));
};
