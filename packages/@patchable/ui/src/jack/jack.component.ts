import { html } from '@grainular/nord';
import './jack.component.css';

type JackProps = {
  readonly label: string;
  readonly dir: 'in' | 'out';
  readonly x: number;
  readonly y: number;
};

/** The given point is the centre of the socket. */
export const Jack = ({ label, dir, x, y }: JackProps) => html`
  <div
    class="group absolute grid h-6 w-[34px] -translate-x-1/2 -translate-y-3 justify-items-center"
    data-dir="${dir}"
    style="left: ${x}px; top: ${y}px"
  >
    <span
      class="group-data-[dir=out]:bg-plate group-data-[dir=out]:text-plate-ink absolute bottom-7 rounded-sm px-1 py-px text-[9px] uppercase"
      data-part="jack-label"
    >
      ${label}
    </span>
    <span class="jack-socket"></span>
  </div>
`;
