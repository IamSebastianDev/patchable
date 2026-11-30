import { grain } from '@grainular/grains';

/**
 * Whether the sidebars are folded into their rails, in rack and workshop alike.
 * The app may set it from what it remembers, and follow it to remember it.
 */
export const sidebarFolded = grain(false);
