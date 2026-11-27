/** The pin under a point on screen, if there is one. */
export const endpointAt = (x: number, y: number) =>
  document.elementFromPoint(x, y)?.closest<HTMLElement>('[data-pin]')?.dataset['pin'];
