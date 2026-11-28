/**
 * An id for each of those wanted: its own where that is free, and otherwise the
 * next number after it, so a copy of `knob1` is `knob2`.
 */
export const freshIds = (taken: readonly string[], wanted: readonly string[]) => {
  const used = new Set(taken);

  return new Map(
    wanted.map((id) => {
      const prefix = id.replace(/\d+$/, '');
      const numbered = Array.from({ length: used.size + 1 }, (_, i) => `${prefix}${i + 1}`);
      const next = used.has(id) ? numbered.find((candidate) => !used.has(candidate))! : id;
      used.add(next);

      return [id, next] as const;
    }),
  );
};
