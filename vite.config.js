import { copyFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig } from 'vite';
import { fakeApi } from './dev/fake-api.js';

// GitHub Pages serves 404.html for /{username}/{year}, so it has to be the app itself
const pagesFallback = () => {
  let folder;

  return {
    name: 'pages-fallback',
    apply: 'build',
    configResolved(config) {
      folder = config.build.outDir;
    },
    closeBundle() {
      copyFileSync(join(folder, 'index.html'), join(folder, '404.html'));
    },
  };
};

export default defineConfig(({ command }) => {
  if (command === 'build') {
    process.env.NODE_ENV = 'production'; // whatever the shell says, or development tools would ship
  }

  return {
    base: '/', // absolute paths, because pages live at /{username}/{year}
    plugins: [fakeApi(), pagesFallback()],
    build: { sourcemap: true, chunkSizeWarningLimit: 800 },
  };
});
