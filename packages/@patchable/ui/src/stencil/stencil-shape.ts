import { combined, derived, type Grain } from '@grainular/grains';
import { decalPath } from '../decal/decal-path.js';
import { controlSizes } from '../layout/control-sizes.js';
import type { Point } from '../layout/point.js';
import type { StencilModel } from './is-stencil.js';

type By<K> = Extract<StencilModel, { kind: K }>;

/** Each kind of printing as SVG in panel pixels, white where light gets through. */
const shapes: {
  readonly [K in StencilModel['kind']]: (control: By<K>, at: Grain<Point>) => Grain<string>;
} = {
  decal: ({ shape, size, height, rounding, turn }, at) =>
    derived(
      combined([at, shape, size, height, rounding, turn]),
      ([{ x, y }, name, side, tall, round, angle]) => {
        const width = side || controlSizes.decal;
        const high = tall || width;
        const d = decalPath({ shape: name, width, height: high, rounding: round });
        const place = `translate(${x} ${y}) rotate(${angle || 0}) scale(${width / 100} ${high / 100})`;

        return `<path fill="#fff" fill-rule="evenodd" transform="${place}" d="${d}"/>`;
      },
    ),
  // By its alpha: where a picture is clear, nothing gets through.
  image: ({ source, size, turn }, at) =>
    derived(combined([at, source, size, turn]), ([{ x, y }, href, side, angle]) => {
      const width = side || controlSizes.image;
      const box = `x="${x - width / 2}" y="${y - width / 2}" width="${width}" height="${width}"`;

      return `<image href="${href}" ${box} transform="rotate(${angle || 0} ${x} ${y})"/>`;
    }),
  line: ({ d, width, dashed, filled }, at) =>
    derived(combined([at, d, width, dashed, filled]), ([{ x, y }, path, weight, broken, solid]) => {
      const stroke = `stroke="#fff" stroke-width="${weight ?? 1}" stroke-linecap="round" stroke-linejoin="round"`;
      const rest = `fill="${solid ? '#fff' : 'none'}" ${broken ? 'stroke-dasharray="0.1 2.6"' : ''}`;

      return `<path ${stroke} ${rest} transform="translate(${x} ${y})" d="${path}"/>`;
    }),
};

export const stencilShape = <K extends StencilModel['kind']>(
  control: By<K> & { kind: K },
  at: Grain<Point>,
) => shapes[control.kind](control, at);
