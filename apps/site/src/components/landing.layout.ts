import type { AuroraLayoutProps } from '@grainular/aurora';
import { context } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import { studioUrl } from '../studio-url';

export default ({ content }: AuroraLayoutProps) => {
  const { base = '/' } = context();

  return html`
    <main class="landing" data-aurora-transition-content>
      <section class="landing-hero">
        <div class="landing-intro">
          <h1>Patch your own sound<span>.</span></h1>
          <p>
            A modular synth in your browser. Connect modules to make a patch, or build a module of
            your own in the workshop.
          </p>
          <div class="landing-actions">
            <a class="landing-action" href="${studioUrl}">Open Studio <span>↗</span></a>
            <a class="landing-action landing-action-secondary" href="${base}modules">
              Browse modules
            </a>
            <a class="landing-action landing-action-secondary" href="${base}docs">Read the docs</a>
          </div>
        </div>
        <div class="landing-rack-slot">${content}</div>
      </section>
    </main>
  `;
};
