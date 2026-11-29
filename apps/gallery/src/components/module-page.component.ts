import { readData } from '@grainular/aurora';
import { context } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import { ModuleSpecSchema } from '@patchable/spec';
import { describeModule, ModulePreview } from '@patchable/ui';
import * as v from 'valibot';

/** One module: its front, what it takes and gives, and the file to take away. */
export default () => {
  const spec = readData('module', ModuleSpecSchema);
  const filename = readData('filename', v.string());
  const { base = '/' } = context();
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
      <a class="tool" href="${base}downloads/${filename}" download="${filename}">Download JSON</a>
    </p>
    ${section('Inputs', inputs)} ${section('Outputs', outputs)} ${section('Controls', controls)}
  `;
};
