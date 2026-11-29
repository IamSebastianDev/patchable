import type { NodeManifest } from '@patchable/spec';

const signal = { type: 'sig' } as const;
const setting = { type: 'value', cv: true, default: 0 } as const;

/** A tone on `p1` hertz above A3, to start from. */
const starter = `// Runs once, to set up. The function returned runs once per sample.
const wave = (phase) => Math.sin(2 * Math.PI * phase);

return () => {
  // \`state\` is kept when the code changes. A number returned is out1.
  state.phase = ((state.phase ?? 0) + (220 + p[0]) / sampleRate) % 1;
  return wave(state.phase) * 0.5;
};
`;

/**
 * Runs code of your own. Code that ends in `return () => { ... }` runs once, and
 * what it returns runs once per sample; other code is itself run per sample.
 * Either is the body of a function given:
 * `inputs`, the eight signals; `patched`, whether something is patched to each; `p`, the eight values; `out`, four to write,
 * zero until written; `state`, which stays while the code changes; `keep`, an object of plain numbers,
 * strings, lists and objects which is saved with the rack and is there again when the
 * code starts; `sampleRate`; `rising(slot,
 * value)`, true as a value goes above 0.5, told apart by slot; and `show(text)`,
 * `plot(a, b)` and `bars(values)`, for a display wired to `view`: text, one or
 * two lists of levels from -1 to 1 drawn as lines, or levels from 0 to 1 side by
 * side. The latest of them is what shows. A number returned is `out1`. A switch wired to a
 * value gives it the number of its position, from 0, and a signal wired to one is
 * added to it.
 */
export const firmware = {
  type: 'firmware',
  draw: 60,
  code: { default: starter },
  inputs: {
    in1: signal,
    in2: signal,
    in3: signal,
    in4: signal,
    in5: signal,
    in6: signal,
    in7: signal,
    in8: signal,
    p1: setting,
    p2: setting,
    p3: setting,
    p4: setting,
    p5: setting,
    p6: setting,
    p7: setting,
    p8: setting,
  },
  outputs: {
    out1: signal,
    out2: signal,
    out3: signal,
    out4: signal,
    view: { type: 'view' },
  },
} as const satisfies NodeManifest;
