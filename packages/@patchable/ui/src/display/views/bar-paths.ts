import { SCREEN } from './trace-lines.js';

/** The part of its place each bar leaves empty, so that they stay apart. */
const GAP = 0.2;

/** A rectangle for each value, from the foot up. */
export const barPaths = (values: Float32Array) => {
  const place = SCREEN.width / values.length;
  const wide = (place * (1 - GAP)).toFixed(1);

  return Array.from(values, (value, index) => {
    const left = ((index + GAP / 2) * place).toFixed(1);
    const tall = (value * SCREEN.height).toFixed(1);

    return `M${left} ${SCREEN.height}h${wide}v-${tall}h-${wide}Z`;
  }).join('');
};
