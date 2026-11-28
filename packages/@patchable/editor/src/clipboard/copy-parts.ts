import type { Wire } from '@patchable/spec';
import type { Selection } from '../editor/selection.js';
import type { ControlModel } from '../model/control-model.js';
import { controlSpec } from '../model/control-spec.js';
import type { ModuleModel } from '../model/module-model.js';
import { nodeSpec } from '../model/node-spec.js';
import type { Clip } from './clip.js';
import type { PlaceOf } from './place.js';

/**
 * One control as data. A jack stays normalled, and an LED stays behind printing,
 * only where what it refers to comes along.
 */
const takeControl =
  (chosen: ReadonlySet<Selection>, placeOf: PlaceOf) => (control: ControlModel) => {
    const spec = Object.assign(controlSpec(control), placeOf(control));
    const source = control.kind === 'jack' ? control.normal() : undefined;
    if (spec.kind === 'jack' && !(source && chosen.has(source))) delete spec.normal;
    const shape = control.kind === 'led' ? control.behind() : undefined;
    if (spec.kind === 'led' && !(shape && chosen.has(shape))) delete spec.behind;

    return spec;
  };

type Options = {
  readonly model: ModuleModel;
  /** Controls or nodes, not both, as a choice is. */
  readonly items: readonly Selection[];
  readonly placeOf: PlaceOf;
};

/** Takes down what is chosen, in the order it is stacked, each where it is now. */
export const copyParts = ({ model, items, placeOf }: Options): Clip | undefined => {
  if (items.length === 0) return undefined;

  const chosen = new Set(items);
  const controls = model.controls().filter((control) => chosen.has(control));

  if (controls.length > 0) {
    return { side: 'front', controls: controls.map(takeControl(chosen, placeOf)) };
  }

  const nodes = model.nodes().filter((node) => chosen.has(node));
  const among = model.wires().flatMap(({ from, to }): Wire[] => {
    if (!('node' in from && 'node' in to)) return [];
    if (!(chosen.has(from.node) && chosen.has(to.node))) return [];

    return [[`${from.node.id()}.${from.name}`, `${to.node.id()}.${to.name}`]];
  });

  return {
    side: 'back',
    nodes: nodes.map((node) => Object.assign(nodeSpec(node), placeOf(node))),
    wires: among,
  };
};
