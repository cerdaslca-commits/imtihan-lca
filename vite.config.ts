import fs from 'node:fs'
import path from 'path'
import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'

/**
 * Sebagian aset terunggah di akar repo (media/, dokumen/, favicon.png), bukan di public/.
 * Saat build, salin ke dist agar tetap tampil. Berkas yang sudah ada dari public/ tidak ditimpa.
 */
function salinAsetAkar(): Plugin {
  return {
    name: 'salin-aset-akar',
    apply: 'build',
    closeBundle() {
      const root = import.meta.dirname
      for (const nama of ['media', 'dokumen', 'favicon.png']) {
        const src = path.resolve(root, nama)
        if (fs.existsSync(src)) fs.cpSync(src, path.resolve(root, 'dist', nama), { recursive: true, force: false })
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), salinAsetAkar()],
  resolve: {
    alias: {
      '@': path.resolve(import.meta.dirname, './src'),
      '@shared': path.resolve(import.meta.dirname, './shared'),
    },
  },
  server: {
    proxy: { '/api': { target: 'http://localhost:3000', changeOrigin: true } },
  },
  build: { chunkSizeWarningLimit: 900 },
})
