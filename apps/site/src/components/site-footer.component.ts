import { context } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import './site-footer.css';

/** The credit stays centered while the legal links sit at the right edge. */
export default () => {
  const { base = '/' } = context();
  const year = new Date().getFullYear();

  return html`
    <footer class="aurora-footer site-footer">
      <div class="site-footer-content">
        <p class="site-footer-credit">
          © Sebastian Heinz ${year}, built lovingly with
          <a href="https://docs.nordjs.dev">Nørd</a>.
        </p>
        <nav class="site-footer-links">
          <a href="${base}legal">Legal</a>
          <a href="${base}privacy">Privacy</a>
        </nav>
      </div>
    </footer>
  `;
};
