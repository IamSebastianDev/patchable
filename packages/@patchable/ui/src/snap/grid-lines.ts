/** Where the lines of one direction of the grid are, from one edge to the other. */
export const gridLines = (length: number, step: number) =>
  Array.from({ length: Math.floor(length / step) + 1 }, (_, line) => line * step);
