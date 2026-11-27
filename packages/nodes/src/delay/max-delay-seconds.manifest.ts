/**
 * Longest delay time. Web Audio fixes it when the node is created, so it has to
 * be chosen up front; longer buffers cost memory per instance.
 */
export const MAX_DELAY_SECONDS = 2;
