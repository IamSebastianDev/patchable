/** How far along its throw a switch with this many options stands. */
export const switchThrow = (index: number, options: number) => index / Math.max(1, options - 1);
