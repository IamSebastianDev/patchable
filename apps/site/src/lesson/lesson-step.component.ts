import { html, type PropsWithChildren } from '@grainular/nord';

type Props = {
  readonly title: string;
  /** What to show beside this step, where a lesson draws it. */
  readonly shows?: string;
};

/** Markdown stays Markdown; the stepper only changes which section is visible. */
export default ({ title, shows = '', children }: PropsWithChildren<Props>) => html`
  <section class="first-patch-step" data-tutorial-step data-shows="${shows}">
    <h2>${title}</h2>
    ${children}
  </section>
`;
