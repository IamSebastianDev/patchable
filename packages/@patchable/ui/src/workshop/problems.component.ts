import { derived } from '@grainular/grains';
import { $each, html } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import type { Issue } from '@patchable/spec';

const Problem = ({ severity, path, message }: Issue) => html`
  <li class="data-[severity=error]:text-danger text-muted text-xs" data-severity="${severity}">
    ${path ? `${path}: ` : ''}${message}
  </li>
`;

/** What is wrong with the module as it stands. Audio waits until it is right. */
export const Problems = ({ editor: { issues } }: { readonly editor: Editor }) => html`
  <ul class="grid gap-1" data-part="issues">
    ${$each(derived(issues, (current) => [...current]))
      .$as(Problem)
      .$empty(() => html`<li class="text-muted text-xs" data-part="no-issues">None.</li>`)}
  </ul>
`;
