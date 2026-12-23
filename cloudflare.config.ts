import { defineConfig } from 'cf/config';

export default defineConfig({
  worker: {
    name: 'math-tool',
    compatibilityDate: '2026-12-17',
    entrypoint: '@tanstack/react-start/server-entry',
    domains: ['math.tseku.dev'],
    observability: { enabled: true },
  },
});
