import { derived, grain, type WritableGrain } from '@grainular/grains';
import type { Change } from './change.js';
import { trackedGrain } from './tracked-grain.js';

/** What is undone at once, in the order it happened. */
type Step = readonly Change[];

/** How many steps are remembered. */
const LIMIT = 100;

/**
 * Undo and redo by reverse actions. Changes made in the same tick are one step.
 */
export const createHistory = () => {
  const past = grain<readonly Step[]>([]);
  const future = grain<readonly Step[]>([]);

  // The step being gathered.
  const open = new Map<object, Change>();
  // While a step is being undone, what it records belongs to the other stack.
  let replaying = false;
  let muted = false;

  const take = () => {
    const step = [...open.values()];
    open.clear();

    return step;
  };

  /** Closes the open step. A new one leaves nothing to redo. */
  const commit = () => {
    const step = take();
    if (step.length === 0) return;

    past.update((steps) => [...steps, step].slice(-LIMIT));
    future.set([]);
  };

  const record = (change: Change) => {
    if (muted) return;
    if (open.size === 0 && !replaying) queueMicrotask(commit);
    if (!open.has(change.target)) open.set(change.target, change);
  };

  /** Undoes the latest step of one stack, putting the way back on the other. */
  const replay = (from: WritableGrain<readonly Step[]>, to: WritableGrain<readonly Step[]>) => {
    commit();

    const step = from().at(-1);
    if (!step) return;

    // Last first, so that it passes only through states there have been.
    replaying = true;
    step.toReversed().forEach(({ reverse }) => reverse());
    replaying = false;

    const back = take();
    from.update((steps) => steps.slice(0, -1));
    to.update((steps) => [...steps, back]);
  };

  return {
    grain: trackedGrain(record),
    canUndo: derived(past, ({ length }) => length > 0),
    canRedo: derived(future, ({ length }) => length > 0),
    undo: () => replay(past, future),
    redo: () => replay(future, past),

    /**
     * Does work that is not to be undone, such as building a model, or moving
     * something that is still in the hand.
     */
    quietly: <T>(work: () => T) => {
      muted = true;
      // Work that throws must not leave everything after it unrecorded.
      try {
        return work();
      } finally {
        muted = false;
      }
    },
  };
};
