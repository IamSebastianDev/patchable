/** The first is what a meter is where it does not say. */
export const meterStyles = ['full', 'segmented', 'circular', 'readout'] as const;

export type MeterStyle = (typeof meterStyles)[number];
