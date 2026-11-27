import { $controlErrors, type Control } from '@grainular/forms';
import type { Grain } from '@grainular/grains';
import { $each, html } from '@grainular/nord';

type RowProps = {
  readonly name: string;
  readonly control: Control<string>;
  /** Present for a field that is picked from, rather than typed. */
  readonly options: Grain<string[]> | undefined;
};

/** A change is written when the field is left or confirmed, not on every key. */
const binding = { updateOn: 'change' } as const;

const typed = ({ name, control }: RowProps) => html`
  <input class="input" data-field="${name}" spellcheck="false" ${control.bind(binding)} />
`;

const picked = ({ name, control, options }: RowProps) => html`
  <select class="input" data-field="${name}" ${control.bind(binding)}>
    ${$each(options!).$as((option) => html`<option value="${option}">${option || 'none'}</option>`)}
  </select>
`;

export const Row = (props: RowProps) => {
  const component = props.options ? picked : typed;

  return html`
    <label class="grid grid-cols-[5rem_1fr] items-center gap-2">
      <span class="text-muted text-xs">${props.name}</span>
      ${component(props)}
    </label>
    ${$controlErrors(
      props.control,
      (message) => html`<small class="text-danger" data-error="${props.name}">${message}</small>`,
    )}
  `;
};
