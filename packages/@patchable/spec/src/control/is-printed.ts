/** The kinds that are only printed: no value, and nothing to wire to. */
export const printedKinds = ['decal', 'image', 'label', 'line'] as const;

export type PrintedKind = (typeof printedKinds)[number];

export const isPrinted = <T extends { readonly kind: string }>(
  control: T,
): control is Extract<T, { readonly kind: PrintedKind }> =>
  printedKinds.some((kind) => kind === control.kind);
