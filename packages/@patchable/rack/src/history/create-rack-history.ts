import { derived, grain, type Grain } from '@grainular/grains';
import type { RackPatch } from '../patch/rack-patch.js';

type Options = {
  readonly patch: Grain<RackPatch>;
  /** Brings the rack back to how a patch has it. */
  readonly restore: (patch: RackPatch) => void;
  /** How long things have to be still before they make a step, in milliseconds. */
  readonly delay: number;
};

/** How many steps back are kept. */
const DEPTH = 100;

/** Specs are known by identity elsewhere, and are too long to compare by text. */
const written = (patch: RackPatch) =>
  JSON.stringify(patch, (key, value: unknown) => (key === 'spec' ? undefined : value));

/**
 * Undo and redo for a rack, as the states it has been still in. A drag or a turn
 * of a knob is one step, taken when it comes to rest.
 */
export const createRackHistory = ({ patch, restore, delay }: Options) => {
  const past = grain<readonly RackPatch[]>([]);
  const future = grain<readonly RackPatch[]>([]);
  let present = patch();
  let pending: ReturnType<typeof setTimeout> | undefined;
  let restoring = false;

  const commit = () => {
    clearTimeout(pending);
    const next = patch();
    if (written(next) === written(present)) return;

    past.update((steps) => [...steps.slice(1 - DEPTH), present]);
    future.set([]);
    present = next;
  };

  patch.subscribe(() => {
    if (restoring) return;

    clearTimeout(pending);
    pending = setTimeout(commit, delay);
  });

  /** Takes the last step off one pile, and puts where it was on the other. */
  const step = (from: typeof past, to: typeof past) => () => {
    // What has not come to rest yet is a step of its own.
    commit();
    const target = from().at(-1);
    if (!target) return;

    from.update((steps) => steps.slice(0, -1));
    to.update((steps) => [...steps, present]);

    restoring = true;
    restore(target);
    restoring = false;
    present = patch();
  };

  const clear = () => {
    clearTimeout(pending);
    past.set([]);
    future.set([]);
    present = patch();
  };

  return {
    canUndo: derived(past, (steps) => steps.length > 0),
    canRedo: derived(future, (steps) => steps.length > 0),
    undo: step(past, future),
    redo: step(future, past),
    /** Isolates a discrete action from any settings still settling around it. */
    act: (change: () => void) => {
      commit();
      change();
      commit();
    },
    clear,
  };
};
