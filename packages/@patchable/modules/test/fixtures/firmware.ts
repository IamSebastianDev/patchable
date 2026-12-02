type Options = {
  readonly code: string;
  readonly values?: readonly number[];
  readonly rate?: number;
};

/** A firmware sample clock for checking control behavior without an audio graph. */
export const firmware = ({ code, values = [], rate = 48_000 }: Options) => {
  const inputs = Array.from({ length: 8 }, () => 0);
  const p = Array.from({ length: 8 }, (_, index) => values[index] ?? 0);
  const out = Array.from({ length: 4 }, () => 0);
  const patched = Array.from({ length: 8 }, () => false);
  const keep: Record<string, unknown> = {};
  const high = new Map<number, boolean>();
  const rising = (slot: number, value: number) => {
    const was = high.get(slot);
    high.set(slot, value > 0.5);
    return value > 0.5 && !was;
  };
  // Executes our own module firmware, exactly as the AudioWorklet does.
  // oxlint-disable-next-line typescript/no-implied-eval
  const tick: unknown = new Function(
    'inputs',
    'p',
    'out',
    'sampleRate',
    'rising',
    'patched',
    'keep',
    code,
  )(inputs, p, out, rate, rising, patched, keep);
  if (typeof tick !== 'function') throw new TypeError('Firmware did not return a sample handler.');
  return {
    inputs,
    p,
    out,
    patched,
    keep,
    tick: () => {
      tick();
    },
  };
};
