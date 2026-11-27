import { grain, type Grain } from '@grainular/grains';
import { isSamePlug, type Cable, type Plug } from '@patchable/spec';
import type { LocateJack } from '../jack/locate-jacks.js';
import type { Point } from '../layout/point.js';

type Options = {
  readonly cables: Grain<readonly Cable[]>;
  readonly locate: LocateJack;
  readonly onPlug: (cable: Cable) => void;
  readonly onUnplug: (input: Plug) => void;
};

/** A cable in the hand: one end is on a jack, the other follows the pointer. */
type Drag = {
  readonly anchor: Plug;
  readonly pointer: Point;
  readonly over: Plug | undefined;
  /** The cable that was pulled to get here, if any. */
  readonly pulled: Cable | undefined;
};

/**
 * The rules of patching by hand, free of the DOM. Grabbing a patched input pulls
 * that cable out to move it; grabbing anything else starts a new one. Either way
 * round works, from output to input or back.
 */
export const createPatching = ({ cables, locate, onPlug, onUnplug }: Options) => {
  const drag = grain<Drag | undefined>(undefined);

  const directionOf = (plug: Plug) => locate(plug).dir;

  /** A cable can only join an output to an input. */
  const fits = (anchor: Plug, target: Plug) => directionOf(anchor) !== directionOf(target);

  const grab = (plug: Plug, pointer: Point) => {
    const pulled = cables().find(({ to }) => isSamePlug(to, plug));
    if (pulled) onUnplug(plug);

    drag.set({ anchor: pulled?.from ?? plug, pointer, over: undefined, pulled });
  };

  const move = (pointer: Point, over: Plug | undefined) => {
    const current = drag();
    if (!current) return;

    const target = over && fits(current.anchor, over) ? over : undefined;
    drag.set({ ...current, pointer, over: target });
  };

  /** Lets go. Anywhere but a fitting jack, the cable is simply gone. */
  const drop = (over: Plug | undefined) => {
    const current = drag();
    drag.set(undefined);
    if (!current || !over || !fits(current.anchor, over)) return;

    const { anchor, pulled } = current;
    const [from, to] = directionOf(anchor) === 'out' ? [anchor, over] : [over, anchor];
    // A cable that was moved is the same cable, and keeps its colour.
    onPlug(pulled?.color ? { from, to, color: pulled.color } : { from, to });
  };

  /** The gesture was taken away from the user, so put things back. */
  const cancel = () => {
    const pulled = drag()?.pulled;
    drag.set(undefined);
    if (pulled) onPlug(pulled);
  };

  return { cables, drag, fits, directionOf, grab, move, drop, cancel, unplug: onUnplug };
};

export type Patching = ReturnType<typeof createPatching>;
