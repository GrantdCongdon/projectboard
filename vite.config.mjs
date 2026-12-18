import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { cp } from 'node:fs/promises'
import { basename } from 'node:path'

export default defineConfig({
  base: './',
  server: { host: '127.0.0.1' },
  build: { copyPublicDir: false },
  plugins: [
    react(),
    {
      name: 'portfolio-public-files',
      apply: 'build',
      async writeBundle({ dir }) {
        await cp('public', dir, {
          recursive: true,
          filter: (path) => !['chip.jpg', '.DS_Store'].includes(basename(path)),
        })
      },
    },
  ],
})
