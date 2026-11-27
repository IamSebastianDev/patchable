import { createDirective } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import { readImage } from '../decal/read-image.js';
import { scaleOf } from '../shared/scale-of.js';
import { toHalf } from '../shared/to-half.js';

/** Where on the panel something was let go, or nowhere if beside it. */
const onPanel = (panel: HTMLElement, { clientX, clientY }: DragEvent) => {
  const { left, top, right, bottom } = panel.getBoundingClientRect();
  if (clientX < left || clientX > right || clientY < top || clientY > bottom) return;

  const scale = scaleOf(panel);

  return { x: toHalf((clientX - left) / scale), y: toHalf((clientY - top) / scale) };
};

/**
 * Takes a picture dropped on the canvas and prints it on the front: where it was
 * let go, or in the middle.
 */
export const droppable = ({ side, illustrate }: Editor) => {
  const takes = (event: DragEvent) =>
    side() === 'front' && Boolean(event.dataTransfer?.types.includes('Files'));
  // Without this the browser would open the file instead.
  const over = (event: DragEvent) => {
    if (takes(event)) event.preventDefault();
  };

  return createDirective<HTMLElement>((element) => {
    const lifetime = new AbortController();
    const { signal } = lifetime;
    const drop = async (event: DragEvent) => {
      if (!takes(event)) return;
      event.preventDefault();

      const panel = element.querySelector<HTMLElement>('[data-module="draft"]');
      const at = panel ? onPanel(panel, event) : undefined;
      const [file] = event.dataTransfer?.files ?? [];
      const source = file && (await readImage(file));
      if (source) illustrate(source, at);
    };

    element.addEventListener('dragover', over, { signal });
    element.addEventListener('drop', (event) => void drop(event), { signal });

    return () => lifetime.abort();
  });
};
