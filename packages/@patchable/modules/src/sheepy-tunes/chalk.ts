/** A drawing in chalk, locked where it is. */
export const chalk = (id: string, x: number, y: number, width: number, d: string) =>
  ({ id, kind: 'line', x, y, d, width, color: 'chalk', locked: true }) as const;
