import { readData } from '@grainular/aurora';
import { context } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import { DEFAULT_HP, ModuleSpecSchema } from '@patchable/spec';
import { describeModule, Markdown, ModulePreview } from '@patchable/ui';
import * as v from 'valibot';
import { filterSearch } from '../catalog/filter-search';
import { noFilters } from '../catalog/module-filter-values';
import { studioUrl } from '../studio-url';

/** One module: its front, what it takes and gives, and the file to take away. */
export default () => {
  const spec = readData('module', ModuleSpecSchema);
  const filename = readData('filename', v.string());
  const { base = '/' } = context();
  const { inputs, outputs, controls } = describeModule(spec);
  const workshop = new URL('/workshop', studioUrl);
  workshop.searchParams.set(
    'module',
    new URL(`${base}downloads/${filename}`, 'https://patchable.cv').href,
  );

  const section = (title: string, parts: typeof inputs) => {
    if (parts.length === 0) return null;

    return html`
      <section>
        <h2>${title}</h2>
        <dl>
          ${parts.map(
            ({ id, name, about, description }) => html`
              <div class="site-module-part" tabindex="0" data-ref="${id}">
                <dt>${name}</dt>
                <dd>
                  ${description ? html`<span>${description}</span>` : null}
                  <span class="site-module-part-spec">${about}</span>
                </dd>
              </div>
            `,
          )}
        </dl>
      </section>
    `;
  };
  const { creator } = spec;
  const metadata = [
    spec.category || 'Uncategorized',
    `${spec.hp ?? DEFAULT_HP} HP`,
    (spec.height ?? '3u').toUpperCase(),
  ].filter(Boolean);

  return html`
    <div class="site-module-page">
      <article class="site-module-detail">
        <header class="site-module-intro">
          <a class="site-module-back" href="${base}modules">← All modules</a>
          <h1>${spec.name}</h1>
          <ul class="site-module-meta">
            <li>
              <a href="${base}modules${filterSearch({ ...noFilters, creator })}">${creator}</a>
            </li>
            ${metadata.map((item) => html`<li>${item}</li>`)}
          </ul>
          ${spec.description ? html`<p>${spec.description}</p>` : null}
          <a class="site-module-action" href="${workshop.href}">Open in Workshop</a>
        </header>
        <div class="site-panel-well">
          ${ModulePreview({ spec, most: 1, within: 240, marked: true })}
        </div>
        <div class="site-module-parts">
          ${
            spec.manual
              ? html`<section class="site-module-manual">
                  <h2>Quick Reference</h2>
                  <div>${Markdown(spec.manual)}</div>
                </section>`
              : null
          }
          ${section('Inputs', inputs)} ${section('Outputs', outputs)}
          ${section('Controls', controls)}
        </div>
      </article>
    </div>
  `;
};
