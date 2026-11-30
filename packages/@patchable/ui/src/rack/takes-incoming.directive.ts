import { createDirective } from '@grainular/nord';
import { announce } from '../dialog/announce.js';
import type { PatchFiles } from './patch-files.js';

type Taking = Pick<PatchFiles, 'incoming' | 'onImport'> & {
  /** Whether the rack may be swapped for another. */
  readonly mayReplace: () => Promise<boolean>;
};

/**
 * Puts a patch that arrives into the rack, as importing its file would: asking
 * first where there is something to lose, and saying so if it is not taken.
 */
export const takesIncoming = ({ incoming, onImport, mayReplace }: Taking) =>
  createDirective(() => {
    const take = async (text: string | undefined) => {
      if (text === undefined) return;

      incoming?.set(undefined);
      if (!(await mayReplace())) return;

      const refused = await onImport(text);
      if (refused) await announce({ caption: 'Patch link', message: refused });
    };

    // What arrived before the rack was looked at is still to be taken.
    void take(incoming?.());

    return incoming?.subscribe((text) => void take(text));
  });
