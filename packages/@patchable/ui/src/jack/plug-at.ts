/** The jack under a point on screen, if there is one. */
export const plugAt = (x: number, y: number) => {
  const found = document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-jack]');
  const { module, jack } = found?.dataset ?? {};

  return module && jack ? { module, jack } : undefined;
};
