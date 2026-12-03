import { createDirective } from '@grainular/nord';
import type { Rack } from '@patchable/rack';

/** Dedicated media keys still belong to the rack while a field or dialog has focus. */
export const mediaKeys = ({ powered, toggleAll }: Pick<Rack, 'powered' | 'toggleAll'>) =>
  createDirective(() => {
    const power = (on: boolean) => {
      if (powered() !== on) toggleAll();
    };
    const play = () => power(true);
    const pause = () => power(false);
    const actions: Readonly<Record<string, () => void>> = {
      MediaPlayPause: toggleAll,
      MediaPlay: play,
      MediaPause: pause,
      MediaStop: pause,
    };
    const press = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat) return;
      const act = actions[event.key];
      if (!act) return;

      event.preventDefault();
      act();
    };

    const lifetime = new AbortController();
    window.addEventListener('keydown', press, { signal: lifetime.signal });

    return () => lifetime.abort();
  });
