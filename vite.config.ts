import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/**
 * Desarrollo local:
 * - Stack completo Docker (WAF → gateway): deja por defecto API en 8080 y actuator en 8081.
 * - Solo `microrm-api` en 8081: en `.env` define `VITE_PROXY_API_TARGET=http://localhost:8081`
 *   (el actuator usará el mismo host si no defines `VITE_PROXY_ACTUATOR_TARGET`).
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '')
  const apiTarget = env.VITE_PROXY_API_TARGET || 'http://localhost:8080'
  const actuatorTarget =
    env.VITE_PROXY_ACTUATOR_TARGET || env.VITE_PROXY_API_TARGET || 'http://localhost:8081'

  return {
    /** Carga `.env` siempre desde esta carpeta (donde está `vite.config.ts`). */
    envDir: __dirname,
    resolve: {
      dedupe: ['vue']
    },
    plugins: [vue()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiTarget,
          changeOrigin: true
        },
        '/actuator': {
          target: actuatorTarget,
          changeOrigin: true
        }
      }
    }
  }
})
