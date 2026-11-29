import { defineConfig } from '@grainular/aurora';
import tailwindcss from '@tailwindcss/vite';
import { defaultClientConditions } from 'vite';
import '@patchable/ui/theme.css';
import './src/gallery.css';

export default defineConfig({
  content: 'docs/**/*.md',
  site: { title: 'Patchable modules', description: 'Modules for Patchable, free to download.' },
  components: [
    { name: 'Shelf', client: true, component: () => import('./src/components/shelf.component') },
    {
      name: 'ModulePage',
      client: true,
      component: () => import('./src/components/module-page.component'),
    },
  ],
  // The workspace packages are read as they are built, as the rack's build does.
  vite: { plugins: [tailwindcss()], resolve: { conditions: [...defaultClientConditions] } },
});
