type Options = {
  readonly wired: readonly string[];
  readonly id: string;
  /** Where it goes; left out, nowhere. */
  readonly header?: number;
};

/**
 * Moves a module's power cable to a header, pulling whatever was in it, or pulls
 * the cable out altogether.
 */
export const plugHeader = ({ wired, id, header }: Options) =>
  wired.map((other, index) => {
    if (index === header) return id;
    return other === id ? '' : other;
  });
