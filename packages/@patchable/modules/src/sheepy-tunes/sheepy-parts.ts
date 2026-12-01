/* Parts of one sort, so that a panel reads as where each of them is. */
const felt = (id: string, text: string, x: number, y: number, size = 4) =>
  ({ id, kind: 'label', text, x, y, size, style: 'felt' }) as const;

const jack = (id: string, dir: 'in' | 'out', x: number, y: number) =>
  ({ id, kind: 'jack', dir, x, y }) as const;

const decal = <const Extra>(id: string, x: number, y: number, extra: Extra) =>
  ({ id, kind: 'decal', x, y, locked: true, color: 'chalk', ...extra }) as const;

export const sheepy = { felt, jack, decal };
