/**
 * Which sound the end of a `sound` output stands for. A wire then needs nothing
 * of its own: whoever is wired to the end asks it.
 */
export const soundIds = new WeakMap<AudioNode, string>();
