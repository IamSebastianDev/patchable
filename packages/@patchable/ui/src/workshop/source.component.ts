import { derived } from '@grainular/grains';
import { $each, html, on } from '@grainular/nord';
import type { Editor } from '@patchable/editor';
import type { Issue } from '@patchable/spec';
import { boundValue } from '../shared/bound-value.directive.js';
import { isFormControl } from '../shared/is-form-control.js';

const Problem = ({ severity, path, message }: Issue) => html`
  <li class="data-[severity=error]:text-danger text-muted text-xs" data-severity="${severity}">
    ${path ? `${path}: ` : ''}${message}
  </li>
`;

/** The module as JSON: whatever the panel cannot do yet can be done here. */
export const Source = ({ editor: { draft } }: { readonly editor: Editor }) => {
  const write = ({ target }: Event) => {
    if (isFormControl(target)) draft.write(target.value);
  };

  return html`
    <section class="grid gap-2">
      <textarea
        class="input h-96 resize-y py-2"
        data-part="source"
        spellcheck="false"
        ${boundValue(draft.source)}
        ${on('input', write)}
      ></textarea>
      <ul class="grid gap-1" data-part="issues">
        ${$each(derived(draft.issues, (issues) => [...issues])).$as(Problem)}
      </ul>
    </section>
  `;
};
