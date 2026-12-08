import { defineConfig } from '@playwright/test';
import base from './playwright.config.js';

export default defineConfig({
  ...base,
  testMatch: '**/recently-viewed/*.spec.js',
  timeout: 60_000,
  use: { ...base.use, screenshot: 'off', trace: 'off', video: 'off' },
});
