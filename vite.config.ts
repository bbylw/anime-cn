import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite-plus';

export default defineConfig({
  plugins: [tailwindcss()],
  build: {
    target: 'es2022',
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
  lint: {
    ignorePatterns: ['dist/**', '.preview/**'],
  },
  fmt: {
    singleQuote: true,
    semi: true,
  },
});
