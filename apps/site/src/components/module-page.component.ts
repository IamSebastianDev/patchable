import { readData } from '@grainular/aurora';
import { context } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import { DEFAULT_HP, ModuleSpecSchema } from '@patchable/spec';
import { describeModule, ModulePreview } from '@patchable/ui';
import * as v from 'valibot';
import { studioUrl } from '../studio-url';

/** One module: its front, what it takes and gives, and the file to take away. */
export default () => {
  const spec = readData('module', ModuleSpecSchema);
  const filename = readData('filename', v.string());
  const contributed = readData('contributed', v.boolean());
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
            ({ name, about, description }) => html`
              <div class="site-module-part">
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
  const metadata = [
    spec.creator,
    spec.category || 'Uncategorized',
    `${spec.hp ?? DEFAULT_HP} HP`,
    (spec.height ?? '3u').toUpperCase(),
  ].filter(Boolean);

  return html`
    <article class="site-module-detail">
      <div class="site-module-hero">
        <header class="site-module-intro">
          <a class="site-module-back" href="${base}modules">← All modules</a>
          <h1>${spec.name}</h1>
          <ul class="site-module-meta">
            ${metadata.map((item) => html`<li>${item}</li>`)}
          </ul>
          ${spec.description ? html`<p>${spec.description}</p>` : null}
          <a class="site-module-download" href="${workshop.href}">Open in Workshop</a>
          <a
            class="site-module-download"
            href="${base}downloads/${filename}"
            download="${filename}"
            hidden="${!contributed}"
            >Download JSON</a
          >
        </header>
        <div class="site-panel-well">${ModulePreview({ spec, most: 1, within: 240 })}</div>
      </div>
      <div class="site-module-parts">
        ${section('Inputs', inputs)} ${section('Outputs', outputs)} ${section('Controls', controls)}
      </div>
    </article>
  `;
};
