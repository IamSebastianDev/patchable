import { combined, derived, grain, type Grain } from '@grainular/grains';
import { $each, createDirective, html } from '@grainular/nord';
import type { Cable as CablePatch, Plug } from '@patchable/spec';
import { Cable } from '../../cable/cable.component.js';
import { createPatching } from '../../cable/create-patching.js';
import type { Bench } from './bench.js';
import { bow } from './bow.js';

/**
 * Patching between the rail and the module on the canvas. The two move apart as
 * the canvas is panned and zoomed, so jacks are found where they are on screen,
 * within the element the cables are drawn over.
 */
export const benchPatching = (bench: Bench, view: Grain) => {
  let surface: HTMLElement | undefined;
  // Counts up whenever jacks may have moved.
  const moved = grain(0);
  const move = () => requestAnimationFrame(() => moved.update((count) => count + 1));

  const jackAt = ({ module, jack }: Plug) =>
    surface?.querySelector<HTMLElement>(`[data-module="${module}"][data-jack="${jack}"]`);

  const locate = (plug: Plug) => {
    const found = jackAt(plug);
    const { left, top } = surface!.getBoundingClientRect();
    const box = found?.getBoundingClientRect();

    return {
      dir: found?.dataset['dir'] === 'out' ? ('out' as const) : ('in' as const),
      x: box ? box.left + box.width / 2 - left : 0,
      y: box ? box.top + box.height / 2 - top : 0,
    };
  };

  const patching = createPatching({
    cables: bench.cables,
    locate,
    onPlug: bench.plug,
    onUnplug: bench.unplug,
  });

  /** On the element that holds both the canvas and the rail. */
  const holds = createDirective<HTMLElement>((element) => {
    surface = element;
    const resized = new ResizeObserver(move);
    resized.observe(element);
    const stops = [view, bench.module, bench.cables].map((changed: Grain) =>
      changed.subscribe(move),
    );
    element.addEventListener('scroll', move, { capture: true });
    move();

    return () => {
      resized.disconnect();
      stops.forEach((stop) => stop());
    };
  });

  const drawn = ({ from, to }: CablePatch) =>
    Cable({
      ends: derived(combined([moved]), () =>
        jackAt(from) && jackAt(to) ? { a: locate(from), b: locate(to) } : undefined,
      ),
      color: grain('signal'),
      ...(from.module === to.module && from.module === bench.rail.id && { route: bow }),
    });

  // The cable in the hand is one more, which is nowhere while there is none.
  const held = derived(patching.drag, (drag) => {
    if (!drag) return undefined;

    const { anchor, over, pointer } = drag;
    return { a: locate(anchor), b: over ? locate(over) : pointer };
  });

  /** Drawn over both, while the module runs. */
  const Cables = () => html`
    <div class="contents" hidden="${derived(bench.running, (on) => !on)}">
      ${$each(derived(bench.cables, (all) => [...all])).$as(drawn)}
      ${Cable({ ends: held, color: grain('signal') })}
    </div>
  `;

  return { patching, holds, Cables };
};
