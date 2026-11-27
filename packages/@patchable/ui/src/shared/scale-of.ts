/** How much an element is magnified on screen, by itself or by what holds it. */
export const scaleOf = (element: HTMLElement) =>
  element.getBoundingClientRect().width / element.offsetWidth || 1;
