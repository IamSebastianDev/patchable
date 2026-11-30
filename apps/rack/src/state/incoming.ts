import { grain } from '@grainular/grains';
import { LINK } from '../share/patch-link.js';
import { unpackText } from '../share/unpack-text.js';

/** A patch that came by link, as the text of a file, until the rack takes it. */
export const incoming = grain<string | undefined>(undefined);

/** Takes the patch out of the address, so that a reload does not bring it again. */
const take = async () => {
  const { hash, pathname, search } = window.location;
  if (!hash.startsWith(LINK)) return;

  window.history.replaceState(window.history.state, '', `${pathname}${search}`);
  // One that did not arrive whole is handed over too, to be refused.
  incoming.set((await unpackText(hash.slice(LINK.length))) ?? '');
};

/** Looks for a patch in the address, now and as it changes. */
export const followLinks = () => {
  window.addEventListener('hashchange', () => void take());
  void take();
};
