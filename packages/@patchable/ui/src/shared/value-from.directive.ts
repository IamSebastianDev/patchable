import type { Grain } from '@grainular/grains';
import { createDirective } from '@grainular/nord';

/**
 * Keeps an input standing where a grain says. The `value` attribute would only do
 * until the input has been moved by hand, which the browser then holds to.
 */
export const valueFrom = (value: Grain<number>) =>
  createDirective<HTMLInputElement>((input) => {
    const show = (next: number) => (input.value = String(next));
    show(value());

    return value.subscribe(show);
  });
