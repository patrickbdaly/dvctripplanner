import { existsSync, readdirSync } from 'node:fs';
import { reactRouter } from '@react-router/dev/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';

// Resort photos are not in the repository. The pages leave out the ones that are missing
const photos = existsSync('public/photos')
  ? readdirSync('public/photos', { recursive: true, encoding: 'utf8' })
  : [];

export default defineConfig({
  // The React Router plugin builds pages and does not run under Vitest
  plugins: process.env.VITEST ? [] : [tailwindcss(), reactRouter()],
  // The site has to come with the licenses of the packages in it. The font's is added after the build
  build: { license: { fileName: 'licenses.txt' } },
  define: { __PHOTOS__: JSON.stringify(photos.map((file) => file.replaceAll('\\', '/'))) },
  test: {
    include: ['tests/**/*.test.ts'],
  },
});
