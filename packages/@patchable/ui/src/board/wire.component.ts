import type { Grain } from '@grainular/grains';
import { html, on } from '@grainular/nord';
import type { PortType } from '@patchable/spec';
import './wire.component.css';

/** The colour of a trace says what it carries: that of the pin it comes from. */
const strokes: Readonly<Record<PortType, string>> = {
  sig: 'stroke-trace-sig',
  param: 'stroke-trace-sig',
  value: 'stroke-trace-value',
  enum: 'stroke-trace-enum',
  view: 'stroke-trace-view',
  sound: 'stroke-trace-sound',
};

type WireProps = {
  readonly path: Grain<string>;
  readonly type?: PortType;
  /** Whether it steps back for what is pointed at. */
  readonly faded?: Grain<boolean>;
  /** Told as the pointer comes and goes. Without it, the wire is not there to it. */
  readonly onPoint?: (over: boolean) => void;
};

/**
 * A whole `<svg>` per wire, so that its path is parsed as SVG. A wider, unseen
 * path under the trace is what the pointer finds.
 */
export const Wire = ({ path, type = 'sig', faded, onPoint }: WireProps) => html`
  <svg
    class="data-[faded=true]:transition-hover data-[faded=true]:opacity-10 pointer-events-none absolute inset-0 size-full overflow-visible"
    data-faded="${faded ?? false}"
  >
    <path
      class="wire-hit fill-none stroke-transparent stroke-12"
      d="${onPoint ? path : ''}"
      data-part="wire-hit"
      ${on('pointerenter', () => onPoint?.(true))}
      ${on('pointerleave', () => onPoint?.(false))}
    ></path>
    <path
      class="stroke-round fill-none stroke-2 ${strokes[type]}"
      d="${path}"
      data-part="wire"
    ></path>
  </svg>
`;
