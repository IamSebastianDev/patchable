import { derived } from '@grainular/grains';
import { isSamePlug, type Plug } from '@patchable/spec';
import type { Patching } from '../cable/create-patching.js';

type Options = {
  readonly patching: Patching;
  readonly plug: Plug;
};

/** While a cable is in the hand, every jack shows whether it could take it. */
export const cableState = ({ patching, plug }: Options) =>
  derived(patching.drag, (drag) => {
    if (!drag || isSamePlug(drag.anchor, plug)) return 'idle';
    if (!patching.fits(drag.anchor, plug)) return 'dim';

    return drag.over && isSamePlug(drag.over, plug) ? 'over' : 'target';
  });
