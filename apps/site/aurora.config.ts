import { defineConfig } from '@grainular/aurora';
import '@patchable/ui/theme.css';
import '@patchable/ui/select.css';
import tailwindcss from '@tailwindcss/vite';
import { defaultClientConditions } from 'vite';
import { version } from './package.json';
import './src/components/module-sidebar.css';
import './src/components/site-footer.css';
import { firstModuleLessons } from './src/guides/first-module-lessons';
import { firstPatchLessons } from './src/first-patch/first-patch-lessons';
import './src/first-patch/lesson-index.css';
import './src/landing.css';
import { moduleDownloads } from './src/module-downloads.plugin';
import './src/not-found/not-found.css';
import './src/site.css';
import { studioUrl } from './src/studio-url';

export default defineConfig({
  content: 'docs/**/*.md',
  page: {
    head: `<link rel="icon" href="/favicon.png" type="image/png" sizes="64x64" /><meta name="application-version" content="${version}" />`,
  },
  navigation: [
    {
      root: '/docs',
      path: '/docs',
      label: 'Getting started',
      children: [
        { path: '/docs/eurorack', label: 'How Eurorack works' },
        { path: '/docs/studio', label: 'Using the Studio' },
      ],
    },
    {
      root: '/docs',
      path: '/docs/first-patch',
      label: 'Patching your first rack',
      children: firstPatchLessons.map(({ path, title }) => ({
        path,
        label: title,
      })),
    },
    {
      root: '/docs',
      path: '/docs/first-module',
      label: 'Build your first module',
      children: [
        ...firstModuleLessons.map(({ path, title }) => ({ path, label: title })),
        { path: '/docs/first-module/share', label: 'Share your module' },
      ],
    },
    {
      root: '/docs',
      path: '/docs/community',
      label: 'Community',
      children: [{ path: '/docs/share-a-patch', label: 'Share a patch' }],
    },
    {
      root: '/docs',
      path: '/docs/framework',
      label: 'Framework',
      children: [
        { path: '/docs/framework/modules', label: 'Module files' },
        { path: '/docs/framework/signals', label: 'Nodes and signals' },
        { path: '/docs/framework/patches', label: 'Patches and storage' },
      ],
    },
    { root: '/modules', path: '/modules', label: 'All modules' },
  ],
  slots: {
    footer: {
      client: false,
      component: () => import('./src/components/site-footer.component'),
    },
  },
  site: {
    title: 'Patchable',
    url: 'https://patchable.cv',
    // What a shared link shows, a patched rack beside the name.
    image: '/og.png',
    logo: '/favicon.png',
    description: 'A modular synth and module workshop in your browser.',
    navigation: [
      { text: 'Patchable', link: '/' },
      { text: 'Modules', link: '/modules' },
      { text: 'Docs', link: '/docs' },
      { text: 'Play', link: studioUrl },
    ],
    social: [
      {
        icon: 'github',
        label: 'Patchable on GitHub',
        link: 'https://github.com/IamSebastianDev/patchable',
      },
    ],
  },
  layouts: [
    {
      name: 'first-patch',
      layout: () => import('./src/first-patch/first-patch.layout'),
    },
    {
      name: 'first-module',
      layout: () => import('./src/guides/first-module.layout'),
    },
    {
      name: 'landing',
      layout: () => import('./src/components/landing.layout'),
    },
    {
      name: 'not-found',
      layout: () => import('./src/not-found/not-found.layout'),
      slots: {
        rack: {
          client: true,
          component: () => import('./src/not-found/not-found-rack.component'),
        },
      },
    },
    {
      name: 'modules',
      layout: () => import('./src/components/modules.layout'),
      slots: {
        sidebar: {
          client: false,
          component: () => import('./src/components/module-sidebar.component'),
        },
        filters: {
          client: true,
          component: () => import('./src/catalog/module-filters.component'),
        },
      },
    },
  ],
  components: [
    {
      name: 'FirstPatchLesson',
      client: true,
      component: () => import('./src/first-patch/first-patch-lesson.component'),
    },
    {
      name: 'LessonIndex',
      client: false,
      component: () => import('./src/first-patch/lesson-index.component'),
    },
    {
      name: 'LessonStep',
      client: false,
      component: () => import('./src/lesson/lesson-step.component'),
    },
    {
      name: 'FirstModuleLesson',
      client: true,
      component: () => import('./src/guides/first-module-lesson.component'),
    },
    {
      name: 'FirstFilter',
      client: false,
      component: () => import('./src/guides/first-filter.component'),
    },
    {
      name: 'LandingRack',
      client: true,
      component: () => import('./src/components/landing-rack.component'),
    },
    {
      name: 'Shelf',
      client: false,
      component: () => import('./src/components/shelf.component'),
    },
    {
      name: 'ModulePage',
      client: false,
      component: () => import('./src/components/module-page.component'),
    },
    {
      name: 'PointOutParts',
      client: true,
      component: () => import('./src/catalog/point-out-parts.component'),
    },
  ],
  // The workspace packages are read as they are built, as the rack's build does.
  vite: {
    plugins: [tailwindcss(), moduleDownloads()],
    resolve: { conditions: [...defaultClientConditions] },
  },
});
