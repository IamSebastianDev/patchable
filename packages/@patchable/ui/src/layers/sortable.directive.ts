import { createDirective } from '@grainular/nord';

type Options<T> = {
  readonly item: T;
  /** What is being dragged, shared by the rows that can swap places. */
  readonly held: { item: T | undefined };
  readonly onMove: (item: T, target: T) => void;
};

/** Makes a row one that can be dragged to the place of another. */
export const sortable = <T>({ item, held, onMove }: Options<T>) => {
  const lift = (event: DragEvent) => {
    held.item = item;
    // Some browsers do not start a drag that carries nothing.
    event.dataTransfer?.setData('text/plain', '');
  };
  // Only what was lifted from among these rows may be put down here.
  const over = (event: DragEvent) => {
    if (held.item !== undefined) event.preventDefault();
  };
  const drop = (event: DragEvent) => {
    if (held.item === undefined) return;

    event.preventDefault();
    onMove(held.item, item);
  };
  const end = () => {
    held.item = undefined;
  };

  return createDirective<HTMLElement>((row) => {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    row.draggable = true;
    row.addEventListener('dragstart', lift, { signal });
    row.addEventListener('dragover', over, { signal });
    row.addEventListener('drop', drop, { signal });
    row.addEventListener('dragend', end, { signal });

    return () => lifetime.abort();
  });
};
