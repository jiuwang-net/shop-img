import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import path from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src')
    }
  },
  server: {
    host: '0.0.0.0',
    port: 8080,
    allowedHosts: ['.monkeycode-ai.online'],
    proxy: {
      '/auth': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true
      },
      '/user': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true
      },
      '/generate': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true
      },
      '/admin': {
        target: 'http://127.0.0.1:3000',
        changeOrigin: true
      }
    }
  }
})
