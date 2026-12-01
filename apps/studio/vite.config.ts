import { execSync } from 'node:child_process';
import tailwindcss from '@tailwindcss/vite';
import { defaultClientConditions, defineConfig } from 'vite';

/** The commit this is built from; while developing, the one the server started at. */
const commit =
  process.env.BUILD_COMMIT?.slice(0, 7) ??
  execSync('git rev-parse --short HEAD', { encoding: 'utf8' }).trim();

/**
 * While developing, workspace packages are read from their source (the `source`
 * condition in their exports), so editing one shows up without building it.
 * Production builds use what the packages actually ship.
 */
export default defineConfig(({ command }) => ({
  plugins: [tailwindcss()],
  define: { BUILD_COMMIT: JSON.stringify(commit) },
  resolve: {
    conditions:
      command === 'serve' ? ['source', ...defaultClientConditions] : [...defaultClientConditions],
  },
}));
