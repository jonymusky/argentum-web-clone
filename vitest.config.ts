import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    // Solo incluir archivos .test.ts (excluir .spec.ts que son de Playwright)
    include: ['tests/**/*.test.ts', 'server/tests/**/*.test.ts'],
    exclude: ['tests/**/*.spec.ts', 'node_modules/**'],
  },
});
