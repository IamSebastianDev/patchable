import { getElement } from './get-element.js';

/**
 * The page's start and stop buttons. `play` starts the sound and hands back the
 * way to stop it, so holding that function is what "playing" means.
 */
export const createTransport = (play: () => () => void) => {
  const start = getElement('start', HTMLButtonElement);
  const stop = getElement('stop', HTMLButtonElement);
  const status = getElement('status', HTMLParagraphElement);

  let halt: (() => void) | undefined;

  const show = () => {
    const playing = halt !== undefined;

    start.disabled = playing;
    stop.disabled = !playing;
    status.textContent = playing ? 'Playing' : 'Stopped';
  };

  start.addEventListener('click', () => {
    halt = play();
    show();
  });

  stop.addEventListener('click', () => {
    halt?.();
    halt = undefined;
    show();
  });
};
