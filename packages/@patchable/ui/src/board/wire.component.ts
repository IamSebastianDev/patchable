import type { Grain } from '@grainular/grains';
import { html } from '@grainular/nord';
import type { PortType } from '@patchable/spec';

/** The colour of a trace says what it carries: that of the pin it comes from. */
const strokes: Readonly<Record<PortType, string>> = {
  sig: 'stroke-trace-sig',
  param: 'stroke-trace-sig',
  value: 'stroke-trace-value',
  enum: 'stroke-trace-enum',
};

type WireProps = {
  readonly path: Grain<string>;
  readonly type?: PortType;
};

/** A whole `<svg>` per wire, so that its path is parsed as SVG. */
export const Wire = ({ path, type = 'sig' }: WireProps) => html`
  <svg class="pointer-events-none absolute inset-0 size-full overflow-visible">
    <path
      class="stroke-round fill-none stroke-2 ${strokes[type]}"
      d="${path}"
      data-part="wire"
    ></path>
  </svg>
`;
