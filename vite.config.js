import { fileURLToPath, URL } from 'node:url'
import process from 'node:process'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const { VUE_DEVTOOLS } = loadEnv(mode, process.cwd(), 'VUE_DEVTOOLS')
  return {
    plugins: [vue(), ...(mode === 'development' && VUE_DEVTOOLS === 'true' ? [vueDevTools()] : [])],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./src', import.meta.url)),
      },
    },
    server: {
      proxy: { '/api': 'http://127.0.0.1:3001' },
    },
  }
})
