import path from 'node:path';
import { defineConfig } from '@playwright/test';
import base from '../playwright.config.ts';

// The normal config, minus the part that starts the app. The gates start it themselves,
// so the test runner never holds the planted bug switch. See run-tests.ts.
export default defineConfig({
  ...base,
  webServer: undefined,
  // Playwright reads a relative path from this folder, not from the normal config's folder.
  testDir: path.resolve(import.meta.dirname, '..', base.testDir ?? '.'),
});
