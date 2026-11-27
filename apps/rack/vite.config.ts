import tailwindcss from '@tailwindcss/vite';
import { defaultClientConditions, defineConfig } from 'vite';

/**
 * While developing, workspace packages are read from their source (the `source`
 * condition in their exports), so editing one shows up without building it.
 * Production builds use what the packages actually ship.
 */
export default defineConfig(({ command }) => ({
  plugins: [tailwindcss()],
  resolve: {
    conditions:
      command === 'serve' ? ['source', ...defaultClientConditions] : [...defaultClientConditions],
  },
}));
