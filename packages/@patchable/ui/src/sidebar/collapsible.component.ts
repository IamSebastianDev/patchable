import { html, type ComponentFragment } from '@grainular/nord';

type CollapsibleProps = {
  readonly title: string;
  readonly children: ComponentFragment;
};

/** A titled group that can be folded away. Starts open. */
export const Collapsible = ({ title, children }: CollapsibleProps) => html`
  <details class="border-line border-b" data-group="${title}" open>
    <summary
      class="text-muted hover:text-panel-ink cursor-pointer px-3 py-2 text-xs tracking-widest uppercase select-none"
    >
      ${title}
    </summary>
    <div class="px-3 pb-3">${children}</div>
  </details>
`;
