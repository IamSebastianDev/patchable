import { createDirective } from '@grainular/nord';

/** What stands for a part or node: on the panel, on the board and in the layers. */
const PARTS = '[data-handle], [data-pad], [data-chip], [data-layer], [data-layer-group]';

/**
 * A double click on a part asks for its properties. The first of the two clicks
 * has chosen it already; a single one leaves the sidebar where it is.
 */
export const opensProperties = (open: () => void) => {
  const double = ({ target }: Event) => {
    if (target instanceof Element && target.closest(PARTS)) open();
  };

  return createDirective<HTMLElement>((element) => {
    element.addEventListener('dblclick', double);
    return () => element.removeEventListener('dblclick', double);
  });
};
