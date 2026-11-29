import { readData } from '@grainular/aurora';
import { context } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import { DEFAULT_HP, ModuleSpecSchema } from '@patchable/spec';
import { ModulePreview } from '@patchable/ui';
import * as v from 'valibot';

const Shelved = v.array(v.object({ slug: v.string(), spec: ModuleSpecSchema }));

/** Every module there is, by its front. */
export default () => {
  const { base = '/' } = context();

  return html`
    <ul class="gallery-shelf">
      ${readData('modules', Shelved).map(
        ({ slug, spec }) => html`
          <li>
            <a class="gallery-module-card" href="${base}modules/${slug}">
              <div class="gallery-panel-well">
                ${ModulePreview({ spec, most: 0.52, within: 134 })}
              </div>
              <div class="gallery-module-caption">
                <span>${spec.name}</span>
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
  `;
};
