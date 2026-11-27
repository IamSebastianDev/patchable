import { createDirective } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { followPointer } from '../shared/follow-pointer.js';

/**
 * Makes everything a pointer does between pressing and letting go one step to
 * undo, whatever is being dragged underneath.
 */
export const oneStep = ({ hold, release }: Editor) =>
  createDirective<HTMLElement>((element) => {
    const lifetime = new AbortController();
    let stop: (() => void) | undefined;

    // Registered as the press passes by, after what is being dragged has taken
    // hold of the window; so its last write comes before the step closes.
    const start = () => {
      hold();
      stop?.();
      stop = followPointer({ move: () => undefined, end: release, cancel: release });
    };

    element.addEventListener('pointerdown', start, { signal: lifetime.signal });

    return () => {
      stop?.();
      lifetime.abort();
    };
  });
