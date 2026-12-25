import { defineConfig } from 'vitest/config';

/** Unit tests: the settings and the checkers of the project, and the pure code in src/lib when the site has some. */
export default defineConfig({
  test: {
    include: ['tests/unit/**/*.test.ts'],
    coverage: {
      provider: 'v8',
      // Pure code has a test for each line and each branch, from its first line.
      include: ['src/lib/**/*.ts'],
      thresholds: { 100: true },
      reporter: ['text-summary', 'html'],
    },
  },
});
