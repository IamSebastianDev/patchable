import { grain } from '@grainular/grains';
import { canConnect, type Wire } from '@patchable/spec';
import type { Point } from '../layout/point.js';
import type { Pin } from './layout-board.js';

type Options = {
  readonly pins: readonly Pin[];
  readonly wires: readonly Wire[];
  readonly onRewire: (change: { readonly remove?: Wire; readonly add?: Wire }) => void;
};

/** A wire in the hand: one end on a pin, the other following the pointer. */
type Drag = {
  readonly anchor: Pin;
  readonly pointer: Point;
  readonly over: Pin | undefined;
  /** The wire being moved, if this began on a wired input. */
  readonly pulled: Wire | undefined;
};

/** A wire runs from a source to a target whose type it can drive. */
const fits = (a: Pin, b: Pin) => {
  const [from, to] = a.role === 'source' ? [a, b] : [b, a];
  return from.role === 'source' && to.role === 'target' && canConnect(from.type, to.type);
};

/**
 * The rules of wiring by hand, free of the DOM. Nothing changes until the wire is
 * let go: changing the module redraws the board, and the gesture with it.
 */
export const createWiring = ({ pins, wires, onRewire }: Options) => {
  const drag = grain<Drag | undefined>(undefined);
  const pin = (name: string) => pins.find((candidate) => candidate.name === name);

  const grab = (name: string, pointer: Point) => {
    const grabbed = pin(name)!;
    // Several wires may end on one input; the latest is the one that comes off.
    const pulled = grabbed.role === 'target' ? wires.findLast(([, to]) => to === name) : undefined;
    const anchor = pulled ? pin(pulled[0])! : grabbed;

    drag.set({ anchor, pointer, over: undefined, pulled });
  };

  const move = (pointer: Point, name: string | undefined) => {
    const current = drag();
    if (!current) return;

    const target = name === undefined ? undefined : pin(name);
    const over = target && fits(current.anchor, target) ? target : undefined;
    drag.set({ ...current, pointer, over });
  };

  const drop = (name: string | undefined) => {
    const current = drag();
    drag.set(undefined);
    if (!current) return;

    const { anchor, pulled } = current;
    const target = name === undefined ? undefined : pin(name);
    const [from, to] = anchor.role === 'source' ? [anchor, target] : [target, anchor];
    const add: Wire | undefined = from && to && fits(from, to) ? [from.name, to.name] : undefined;

    if (add || pulled) onRewire({ ...(pulled && { remove: pulled }), ...(add && { add }) });
  };

  const cancel = () => drag.set(undefined);

  /** Takes every wire off a pin, for the keyboard. */
  const clear = (name: string) =>
    wires.filter((wire) => wire.includes(name)).forEach((wire) => onRewire({ remove: wire }));

  return { drag, pin, fits, grab, move, drop, cancel, clear };
};

export type Wiring = ReturnType<typeof createWiring>;
