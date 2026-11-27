import type { EndModel } from '@patchable/editor';

/** Which end each pin element stands for. */
export const pinEnds = new WeakMap<Element, EndModel>();

/** The end whose pin is under a point on screen, if there is one. */
export const endAt = (x: number, y: number) => {
  const pin = document.elementFromPoint(x, y)?.closest('[data-pin]');

  return pin ? pinEnds.get(pin) : undefined;
};
