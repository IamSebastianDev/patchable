import type { AuroraLayoutProps } from '@grainular/aurora';
import { html } from '@grainular/nord';

export default ({ content, slots = {} }: AuroraLayoutProps) => html`
  <main class="not-found-layout" data-aurora-transition-content>
    <div class="not-found-intro">${content}</div>
    <div class="not-found-demo">${slots.rack?.({})}</div>
  </main>
`;
