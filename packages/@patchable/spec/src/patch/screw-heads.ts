/**
 * The screws a rack can hold its modules with. A module only has holes, so this
 * belongs to the rack. The first is what a rack has unless it says otherwise.
 */
export const screwHeads = ['slit', 'phillips', 'knurled'] as const;

export type ScrewHead = (typeof screwHeads)[number];
