import { readData } from '@grainular/aurora';
import { context } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import { DEFAULT_HP, ModuleSpecSchema } from '@patchable/spec';
import { ModulePreview } from '@patchable/ui';
import * as v from 'valibot';
import { countLabel } from '../catalog/count-label';

const Shelved = v.array(v.object({ slug: v.string(), spec: ModuleSpecSchema }));

/** Every module there is, by its front. The sidebar's filters hide what doesn't match. */
export default () => {
  const { base = '/' } = context();
  const modules = readData('modules', Shelved);

  return html`
    <section class="site-module-shelf">
      <p class="site-module-shelf-heading">
        <output class="site-module-count"
          ><span>${countLabel(modules.length, modules.length)}</span></output
        >
        in the catalog
      </p>
      <p class="site-module-empty">
        No modules match your filters.
        <button type="reset" form="module-filters">Clear filters</button>
      </p>
      <ul class="site-shelf">
        ${modules.map(
          ({ slug, spec }) => html`
            <li data-module="${slug}">
              <a class="site-module-card" href="${base}modules/${slug}">
                <div class="site-panel-well">
                  ${ModulePreview({ spec, most: 0.52, within: 134 })}
                </div>
                <div class="site-module-caption">
                  <span>${spec.name}</span>
                  <small>${spec.creator}</small>
                  <small
                    >${spec.category || 'Uncategorized'} · ${spec.hp ?? DEFAULT_HP} HP ·
                    ${(spec.height ?? '3u').toUpperCase()}</small
                  >
                </div>
              </a>
            </li>
          `,
        )}
      </ul>
    </section>
  `;
};
