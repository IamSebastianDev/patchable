import { createDirective } from '@grainular/nord';

/** Whether files are being dragged, which the browser would open if let go. */
const carriesFiles = ({ dataTransfer }: DragEvent) =>
  Boolean(dataTransfer?.types.includes('Files'));

const refuse = (event: DragEvent) => {
  if (carriesFiles(event)) event.preventDefault();
};

/**
 * Keeps a file dropped anywhere from being opened in place of the page, which
 * would take all unsaved work with it.
 */
export const keepPage = createDirective(() => {
  const lifetime = new AbortController();
  const { signal } = lifetime;

  window.addEventListener('dragover', refuse, { signal });
  window.addEventListener('drop', refuse, { signal });

  return () => lifetime.abort();
});
