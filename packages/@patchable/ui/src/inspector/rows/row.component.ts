import { html, type ComponentFragment } from '@grainular/nord';

type RowProps = {
  readonly name: string;
  readonly input: ComponentFragment;
};

export const Row = ({ name, input }: RowProps) => html`
  <label class="grid grid-cols-[5rem_1fr] items-center gap-2">
    <span class="text-muted text-xs">${name}</span>
    ${input}
  </label>
`;
