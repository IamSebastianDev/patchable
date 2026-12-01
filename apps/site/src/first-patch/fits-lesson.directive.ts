import { mounted } from '@grainular/nord';

/** The instructions' width beside a rack, with the gap between them. */
const BESIDE = 332;
/** Room around the case: to its sides, and above and below it, where cables hang. */
const AROUND = { x: 32, y: 64 };
/** Smaller than this the lettering can't be read, and the stage scrolls instead. */
const SMALLEST = 0.6;
/** A narrow rack grows into a large window, for bigger knobs and jacks. */
const LARGEST = 1.4;

/**
 * Keeps rack and instructions on screen together, so nobody scrolls between
 * reading and patching. A narrow rack has its instructions beside it, a wide one
 * below, and the rack is sized to whatever room that leaves.
 */
export const fitsLesson = () =>
  mounted<HTMLElement>((workspace) => {
    const stage = workspace.querySelector<HTMLElement>('[data-part="stage"]')!;
    const rack = stage.querySelector<HTMLElement>('.rack')!;

    const fit = () => {
      const { offsetWidth: width, offsetHeight: height } =
        rack.querySelector<HTMLElement>('.case')!;
      const beside = workspace.clientWidth - BESIDE >= width + AROUND.x;
      workspace.dataset['layout'] = beside ? 'beside' : 'below';

      const room = Math.min(
        (stage.clientWidth - AROUND.x) / width,
        (stage.clientHeight - AROUND.y) / height,
      );
      rack.style.zoom = String(Math.max(SMALLEST, Math.min(LARGEST, room)));
    };

    // Choosing a layout resizes the stage being watched, so fit in the next frame
    // rather than inside the observer's own delivery.
    let frame = 0;
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(fit);
    });
    observer.observe(workspace);
    observer.observe(stage);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  });
