/** The name wanted where it is free, and otherwise the next number after its stem. */
export const freeName = (taken: readonly string[], wanted: string) => {
  if (!taken.includes(wanted)) return wanted;

  const stem = wanted.replace(/ \d+$/, '');
  const numbered = Array.from({ length: taken.length + 1 }, (_, i) => `${stem} ${i + 1}`);

  return numbered.find((candidate) => !taken.includes(candidate))!;
};
