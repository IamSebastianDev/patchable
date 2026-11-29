import { readData } from '@grainular/aurora';
import { context } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import { ModuleSpecSchema } from '@patchable/spec';
import { ModulePreview } from '@patchable/ui';
import * as v from 'valibot';

const Shelved = v.array(v.object({ slug: v.string(), spec: ModuleSpecSchema }));

/** Every module there is, by its front. */
export default () => {
  const { base = '/' } = context();

  return html`
    <ul class="flex list-none flex-wrap items-end gap-6 p-0">
      ${readData('modules', Shelved).map(
        ({ slug, spec }) => html`
          <li>
            <a class="grid justify-items-center gap-2" href="${base}modules/${slug}">
              ${ModulePreview({ spec, most: 0.6, within: 220 })}
              <span>${spec.name}</span>
            </a>
          </li>
        `,
      )}
    </ul>
  `;
};
