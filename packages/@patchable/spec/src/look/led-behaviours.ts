/**
 * How an LED shows its signal: as bright as the signal is strong, or fully on
 * once it passes a threshold, or as bright as it is either way from zero, in a
 * second colour below it. The first is what an LED does that does not say.
 */
export const ledBehaviours = ['level', 'gate', 'bipolar'] as const;

export type LedBehaviour = (typeof ledBehaviours)[number];
