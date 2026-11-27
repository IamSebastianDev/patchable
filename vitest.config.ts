import { defineConfig } from 'vitest/config';

// Shared by every package: Vitest looks upwards from the package folder.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    passWithNoTests: true,
  },
});
