const centre = (element: Element) => {
  const { left, top, width, height } = element.getBoundingClientRect();

  return { clientX: left + width / 2, clientY: top + height / 2, bubbles: true };
};

/**
 * A pointer gesture in two halves, so that a test can look at the rack while the
 * cable is still in the hand.
 */
export const grab = (element: Element) => {
  element.dispatchEvent(new PointerEvent('pointerdown', centre(element)));

  const at = (type: string) => (target: Element) =>
    window.dispatchEvent(new PointerEvent(type, centre(target)));

  return { moveOver: at('pointermove'), dropOn: at('pointerup') };
};
