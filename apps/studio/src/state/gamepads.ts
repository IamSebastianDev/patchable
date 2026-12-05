import { openGamepads } from '@patchable/rack';

/** The one set of game controllers, for the rack and the workshop alike. */
export const gamepads = openGamepads();
