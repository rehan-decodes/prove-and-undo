import { defineConfig } from '@playwright/test';

const url = 'http://127.0.0.1:4327/prove-and-undo/';
export default defineConfig({ testDir: 'e2e', fullyParallel: true, use: { baseURL: url }, webServer: { command: 'node scripts/serve.mjs', url } });
