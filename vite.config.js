import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  plugins: [
    vue(),
    {
      name: 'local-market',
      async configureServer(server) {
        await mount(server)
      },
      async configurePreviewServer(server) {
        await mount(server)
      },
    },
  ],
  preview: { host: '127.0.0.1' },
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    open: false,
    watch: { ignored: ['**/runtime/**'] },
    fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/runtime/**', '**/*.sqlite*'] },
  },
  build: {
    chunkSizeWarningLimit: 1200,
    rollupOptions: {
      output: {
        manualChunks: {
          vue: ['vue', 'vue-router'],
          element: ['element-plus'],
          charts: ['echarts/core'],
        },
      },
    },
  },
})

async function mount(server) {
  const { api } = await import(new URL('./server.mjs', import.meta.url).href)
  server.middlewares.use('/api/market', api)
}
