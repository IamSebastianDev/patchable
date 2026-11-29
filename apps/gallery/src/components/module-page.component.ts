import { readData } from '@grainular/aurora';
import { context } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import { DEFAULT_HP, ModuleSpecSchema } from '@patchable/spec';
import { describeModule, ModulePreview } from '@patchable/ui';
import * as v from 'valibot';

/** One module: its front, what it takes and gives, and the file to take away. */
export default () => {
  const spec = readData('module', ModuleSpecSchema);
  const filename = readData('filename', v.string());
  const { base = '/' } = context();
  const { inputs, outputs, controls } = describeModule(spec);

  const section = (title: string, parts: typeof inputs) => {
    if (parts.length === 0) return null;

    return html`
      <section>
        <h2>${title}</h2>
        <dl>
          ${parts.map(
            ({ name, about, description }) => html`
              <div class="gallery-module-part">
                <dt>${name}</dt>
                <dd>
                  ${description ? html`<span>${description}</span>` : null}
                  <span class="gallery-module-part-spec">${about}</span>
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
    <article class="gallery-module-detail">
      <div class="gallery-module-hero">
        <header class="gallery-module-intro">
          <a class="gallery-module-back" href="${base}modules">← All modules</a>
          <h1>${spec.name}</h1>
          <ul class="gallery-module-meta">
            ${metadata.map((item) => html`<li>${item}</li>`)}
          </ul>
          ${spec.description ? html`<p>${spec.description}</p>` : null}
          <a
            class="gallery-module-download"
            href="${base}downloads/${filename}"
            download="${filename}"
            >Download JSON</a
          >
        </header>
        <div class="gallery-panel-well">${ModulePreview({ spec, most: 1, within: 240 })}</div>
      </div>
      <div class="gallery-module-parts">
        ${section('Inputs', inputs)} ${section('Outputs', outputs)} ${section('Controls', controls)}
      </div>
    </article>
  `;
};
