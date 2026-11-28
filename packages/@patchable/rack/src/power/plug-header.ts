import type { Wiring } from '@patchable/spec';

type Options = {
  readonly wired: Wiring;
  readonly id: string;
  /** Where it goes; left out, nowhere. */
  readonly to?: { readonly supply: string; readonly header: number };
};

/**
 * Moves a module's power cable to a header, pulling whatever was in it, or pulls
 * the cable out altogether.
 */
export const plugHeader = ({ wired, id, to }: Options): Wiring =>
  Object.fromEntries(
    Object.entries(wired).map(([supply, headers]) => [
      supply,
      headers.map((other, header) => {
        if (supply === to?.supply && header === to.header) return id;
        return other === id ? '' : other;
      }),
    ]),
  );
