import { html } from '@grainular/nord';
import './jack.component.css';

type JackProps = {
  readonly label: string;
  readonly dir: 'in' | 'out';
  readonly x: number;
  readonly y: number;
};

export const Jack = ({ label, dir, x, y }: JackProps) => html`
  <div class="jack" data-dir="${dir}" style="left: ${x}px; top: ${y}px">
    <span class="jack-label">${label}</span>
    <span class="jack-socket"></span>
  </div>
`;
