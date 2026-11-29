import { readData } from '@grainular/aurora';
import { html, on } from '@grainular/nord';
import { moduleFile } from '@patchable/editor';
import { ModuleSpecSchema } from '@patchable/spec';
import { describeModule, download, ModulePreview } from '@patchable/ui';

/** One module: its front, what it takes and gives, and the file to take away. */
export default () => {
  const spec = readData('module', ModuleSpecSchema);
  const { inputs, outputs, controls } = describeModule(spec);

  const section = (title: string, parts: typeof inputs) => html`
    <section hidden="${parts.length === 0}">
      <h2>${title}</h2>
      <dl>
        ${parts.map(
          ({ name, about, description }) =>
            html`<dt class="font-bold">${name}</dt>
              <dd>${description ? `${description} ` : ''}${about}</dd>`,
        )}
      </dl>
    </section>
  `;

  return html`
    <h1>${spec.name}</h1>
    <p>${spec.description ?? ''}</p>
    ${ModulePreview({ spec, most: 1, within: 600 })}
    <p>
      <button type="button" class="tool" ${on('click', () => download(moduleFile(spec)))}>
        Download
      </button>
    </p>
    ${section('Inputs', inputs)} ${section('Outputs', outputs)} ${section('Controls', controls)}
  `;
};
