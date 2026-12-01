import { html } from '@grainular/nord';
import { firstPatchLessons } from './first-patch-lessons';

/** The course at a glance: each lesson is one whole card to click, in reading order. */
export default () => html`
  <ol class="first-patch-index">
    ${firstPatchLessons.map(
      ({ path, title, description }, index) =>
        html`<li>
          <a href="${path}">
            <span>${index + 1}</span>
            <strong>${title}</strong>
            <small>${description}</small>
          </a>
        </li>`,
    )}
  </ol>
`;
