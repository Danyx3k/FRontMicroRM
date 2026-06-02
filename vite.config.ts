import http from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

/** IPv4 fijo: en Windows `localhost` puede ir a ::1 y el backend solo escucha IPv4 → socket hang up / ECONNRESET. */
const proxyHttpAgent = new http.Agent({ family: 4 })

/**
 * Desarrollo:
 * - Por defecto las rutas `/api` y `/actuator` van al mismo origen 127.0.0.1:8080 (WAF o gateway en Docker).
 * - Si el API solo está en 8081: en `.env` define VITE_PROXY_API_TARGET=http://127.0.0.1:8081 (actuator usa el mismo host salvo VITE_PROXY_ACTUATOR_TARGET).
 */
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, __dirname, '')
  const defaultTarget = 'http://127.0.0.1:8080'
  const apiTarget = (env.VITE_PROXY_API_TARGET || defaultTarget).trim()
  const actuatorTarget = (
    env.VITE_PROXY_ACTUATOR_TARGET ||
    env.VITE_PROXY_API_TARGET ||
    defaultTarget
  ).trim()

  const proxyCommon = {
    changeOrigin: true,
    agent: proxyHttpAgent,
  }

  return {
    envDir: __dirname,
    resolve: {
      dedupe: ['vue'],
    },
    plugins: [vue()],
    server: {
      port: 5173,
      proxy: {
        '/api': {
          target: apiTarget,
          ...proxyCommon,
          configure(proxy) {
            proxy.on('error', (err) => {
              console.error(`[vite proxy /api → ${apiTarget}]`, err.message)
            })
          },
        },
        '/actuator': {
          target: actuatorTarget,
          ...proxyCommon,
          configure(proxy) {
            proxy.on('error', (err) => {
              console.error(`[vite proxy /actuator → ${actuatorTarget}]`, err.message)
            })
          },
        },
      },
    },
  }
})
