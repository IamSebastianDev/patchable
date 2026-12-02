import { readData } from '@grainular/aurora/runtime';
import { html } from '@grainular/nord';
import { ModuleIndexSchema } from '../module-index';

/** Every module's link, prerendered around the island that filters them. */
export default ({ base, filters }: { base: string; filters: ReturnType<typeof html> }) => {
  const { items, selected } = readData('moduleIndex', ModuleIndexSchema);
  const groups = [...Map.groupBy(items, (item) => item.category)].toSorted(([a], [b]) =>
    a.localeCompare(b, 'en'),
  );

  return html`
    <aside class="aurora-sidebar site-module-sidebar">
      <a class="aurora-brand" href="${base}" title="Patchable home">
        <img src="${base}favicon.png" alt="" /><span>Patchable</span>
      </a>
      <nav id="aurora-sidebar-navigation" class="aurora-sidebar-body">
        ${filters}
        <div class="site-module-results">
          <p class="site-module-empty">No modules match your filters.</p>
          ${groups.map(
            ([name, modules]) => html`
              <section class="site-module-group" data-category="${name}">
                <h2>${name}</h2>
                <ul>
                  ${modules.map(
                    ({ slug, name: moduleName, creator }) => html`
                      <li data-module="${slug}">
                        <a
                          class="aurora-navigation-link"
                          data-current="${slug === selected}"
                          href="${base}modules/${slug}"
                        >
                          <span class="site-module-link-label">
                            <span>${moduleName}</span>
                            <small>${creator}</small>
                          </span>
                        </a>
                      </li>
                    `,
                  )}
                </ul>
              </section>
            `,
          )}
        </div>
      </nav>
    </aside>
  `;
};
