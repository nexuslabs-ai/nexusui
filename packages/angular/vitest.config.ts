import angular from '@analogjs/vite-plugin-angular';
import { playwright } from '@vitest/browser-playwright';
import path from 'node:path';
import { defaultClientConditions } from 'vite';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  plugins: [
    angular({ tsconfig: path.resolve(import.meta.dirname, 'tsconfig.json') }),
  ],
  // Tests run on the driver layer's source, so it needs no build first.
  resolve: { conditions: ['@nexusui-so/source', ...defaultClientConditions] },
  // Listed so Vite doesn't find one mid-run and reload the page under a test.
  optimizeDeps: {
    include: [
      '@angular/common',
      '@angular/compiler',
      '@angular/core',
      '@angular/core/testing',
      '@angular/platform-browser',
      '@angular/platform-browser/testing',
      'axe-core',
    ],
  },
  test: {
    name: 'angular',
    include: ['src/**/*.test.ts'],
    setupFiles: ['./test/setup.ts'],
    browser: {
      enabled: true,
      headless: true,
      screenshotFailures: false,
      provider: playwright(),
      instances: [
        { browser: 'chromium' },
        { browser: 'firefox' },
        { browser: 'webkit' },
      ],
    },
  },
});
