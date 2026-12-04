import type { Plugin } from 'vite';
import { guideModules } from './guides/guide-modules';
import { readModules } from './read-modules';
import { readCommunityPatches } from './read-community-patches';
import { patchCatalog } from './patch-catalog';

/** Serve the workshop files in development and emit the same files in the static build. */
export const moduleDownloads = () => {
  const files = new Map<string, string>([
    ['downloads/patches/index.json', JSON.stringify(patchCatalog())],
    ...readModules().map(({ file }) => [`downloads/${file.name}`, file.text] as const),
    ...guideModules.map(({ name, text }) => [`downloads/guides/${name}`, text] as const),
    ...readCommunityPatches().map(({ name, text }) => [`downloads/patches/${name}`, text] as const),
  ]);

  return {
    name: 'patchable-module-downloads',
    configureServer(server) {
      const prefix = new URL(server.config.base, 'http://localhost').pathname;

      server.middlewares.use((request, response, next) => {
        const { method, url = '/' } = request;
        if (method !== 'GET' && method !== 'HEAD') return next();

        const { pathname } = new URL(url, 'http://localhost');
        const text = pathname.startsWith(prefix) && files.get(pathname.slice(prefix.length));
        if (!text) return next();

        response.setHeader('Access-Control-Allow-Origin', '*');
        response.setHeader('Content-Type', 'application/json; charset=utf-8');
        response.end(method === 'HEAD' ? undefined : text);
      });
    },
    generateBundle() {
      for (const [fileName, source] of files) {
        this.emitFile({ type: 'asset', fileName, source });
      }
    },
  } satisfies Plugin;
};
