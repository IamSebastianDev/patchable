type Ink = 'coal' | 'chalk' | 'vermilion';

/** The shapes of one picture, each to be printed by its name in an ink. */
export const kirieInk =
  <Art extends Readonly<Record<string, string>>>(art: Art) =>
  (id: keyof Art & string, color: Ink = 'coal') =>
    ({ kind: 'line', id, x: 0, y: 0, d: art[id]!, width: 0, filled: true, color }) as const;
