import { combined, derived, type WritableGrain } from '@grainular/grains';
import { sidebarFolded } from './sidebar-folded.js';

/**
 * How a rail picks among the sections of its sidebar. The section in sight folds
 * the sidebar away when picked again, and any pick brings it back.
 */
export const sectionPicking = <Name extends string>(shown: WritableGrain<Name>) => {
  /** Brings a section into sight, folded or not. */
  const show = (name: Name) => {
    shown.set(name);
    sidebarFolded.set(false);
  };

  /** A click on the rail. */
  const pick = (name: Name) => {
    if (shown() === name && !sidebarFolded()) return sidebarFolded.set(true);

    show(name);
  };

  /** Whether a section is in sight, which none is while folded. */
  const lit = (name: Name) =>
    derived(combined([shown, sidebarFolded]), ([current, folded]) => !folded && current === name);

  return { show, pick, lit };
};
