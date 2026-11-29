import { grain } from '@grainular/grains';
import {
  endRole,
  rewire,
  type EndModel,
  type ModuleModel,
  type WireModel,
} from '@patchable/editor';
import { canConnect } from '@patchable/spec';
import type { Point } from '../layout/point.js';

/** A wire in the hand: one end on a pin, the other following the pointer. */
type Drag = {
  readonly anchor: EndModel;
  readonly pointer: Point;
  readonly over: EndModel | undefined;
  /** The wire being moved, if this began on a wired input. */
  readonly pulled: WireModel | undefined;
};

/** A wire from one end to the other, whichever way round they were given. */
const wireBetween = (a: EndModel, b: EndModel) => {
  const [from, to] = endRole(a).role === 'source' ? [a, b] : [b, a];
  const source = endRole(from);
  const target = endRole(to);
  const fits =
    source.role === 'source' &&
    target.role === 'target' &&
    canConnect(source.type, target.type, target.cv);

  return fits ? { from, to } : undefined;
};

const fits = (a: EndModel, b: EndModel) => wireBetween(a, b) !== undefined;

/** The rules of wiring by hand, free of the DOM. */
export const createWiring = (model: ModuleModel) => {
  const drag = grain<Drag | undefined>(undefined);

  const grab = (end: EndModel, pointer: Point) => {
    // Several wires may end on one input; the latest is the one that comes off.
    const pulled = model.wires().findLast(({ to }) => to === end);

    drag.set({ anchor: pulled?.from ?? end, pointer, over: undefined, pulled });
  };

  const move = (pointer: Point, end: EndModel | undefined) => {
    const current = drag();
    if (!current) return;

    const over = end && fits(current.anchor, end) ? end : undefined;
    drag.set({ ...current, pointer, over });
  };

  const drop = (end: EndModel | undefined) => {
    const current = drag();
    drag.set(undefined);
    if (!current) return;

    const { anchor, pulled } = current;
    const add = end && wireBetween(anchor, end);
    // Dropped back where it came from, a pulled wire is simply left alone.
    if (pulled && add?.from === pulled.from && add.to === pulled.to) return;

    rewire(model, { remove: pulled, add });
  };

  const cancel = () => drag.set(undefined);

  /** Takes every wire off an end, for the keyboard. */
  const clear = (end: EndModel) =>
    model
      .wires()
      .filter(({ from, to }) => from === end || to === end)
      .forEach((remove) => rewire(model, { remove }));

  return { drag, fits, grab, move, drop, cancel, clear };
};

export type Wiring = ReturnType<typeof createWiring>;
