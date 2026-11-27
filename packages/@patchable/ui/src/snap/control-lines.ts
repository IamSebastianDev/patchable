import type { Point } from '../layout/point.js';

type Options = {
  readonly id: string;
  readonly positions: ReadonlyMap<string, Point>;
  readonly panel: { readonly width: number; readonly height: number };
};

/** A control lines up by its centre: with other controls, and the panel's middle. */
export const controlLines = ({ id, positions, panel }: Options) => {
  const at = positions.get(id)!;
  const others = [...positions].filter(([other]) => other !== id).map(([, point]) => point);

  return {
    x: [{ moving: [at.x], targets: [panel.width / 2, ...others.map(({ x }) => x)] }],
    y: [{ moving: [at.y], targets: [panel.height / 2, ...others.map(({ y }) => y)] }],
  };
};
