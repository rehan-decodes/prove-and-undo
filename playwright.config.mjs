import { defineConfig } from '@playwright/test';

const url = (port) => `http://127.0.0.1:${port}/prove-and-undo/`;
const server = (port, dir) => ({ command: 'node scripts/serve.mjs', url: url(port), env: { PORT: String(port), DIR: dir } });

// The same tests run on the planner and on the one-file page for the Claude artifact.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  projects: [
    { name: 'planner', testMatch: 'planner.spec.mjs', use: { baseURL: url(4327) } },
    { name: 'artifact', use: { baseURL: url(4329) } },
  ],
  webServer: [server(4327, 'planner'), server(4329, 'dist-artifact')],
});
