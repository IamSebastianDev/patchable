/**
 * The first is what a slider is where it does not say. An upright one is slim,
 * with a tall cap on a thin slot, so that many fit side by side.
 */
export const sliderStyles = ['standard', 'upright'] as const;

export type SliderStyle = (typeof sliderStyles)[number];
