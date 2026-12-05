import { fixed } from './fixed.js';

export const dot = (x: number, y: number, radius: number) => {
  const r = fixed(radius);
  const across = fixed(radius * 2);

  return `M${fixed(x - radius)} ${fixed(y)}a${r} ${r} 0 1 0 ${across} 0a${r} ${r} 0 1 0 -${across} 0Z`;
};
