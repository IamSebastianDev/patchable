/**
 * How an LED shows its signal: as bright as the signal is strong, or fully on
 * once it passes a threshold. The first is what an LED does that does not say.
 */
export const ledBehaviours = ['level', 'gate'] as const;

export type LedBehaviour = (typeof ledBehaviours)[number];
