import { defineConfig } from 'vitest/config'

// Vitest runs the tests in test/. "jsdom" is a pretend browser page, so tests
// can draw a component and click on it without opening a real browser.
export default defineConfig({
  esbuild: { jsx: 'automatic' },
  css: { postcss: { plugins: [] } }, // tests check words and links, not styling
  test: {
    environment: 'jsdom',
    include: ['test/**/*.test.jsx'],
  },
})
