import { createDirective } from '@grainular/nord';
import type { Editor } from '@patchable/editor';

/**
 * Escape lets go of the selection, and the module's own properties show again. A
 * click on nothing does the same, as the marquee sees to.
 */
export const deselects = ({ select }: Editor) => {
  const keydown = ({ key }: KeyboardEvent) => {
    if (key === 'Escape') select(undefined);
  };

  return createDirective<HTMLElement>((element) => {
    element.addEventListener('keydown', keydown);

    return () => element.removeEventListener('keydown', keydown);
  });
};
