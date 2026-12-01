import { html, type PropsWithChildren } from '@grainular/nord';

/** Markdown stays Markdown; the stepper only changes which section is visible. */
export default ({ title, children }: PropsWithChildren<{ title: string }>) => html`
  <section class="first-patch-step" data-tutorial-step>
    <h2>${title}</h2>
    ${children}
  </section>
`;
