/**
 * Comprueba que el API Spring Boot responde (Actuator).
 * En dev, Vite enruta `/actuator` según `vite.config.ts` (por defecto 8081, o el mismo que `/api` si usas `VITE_PROXY_API_TARGET`).
 */
export type BackendHealth = 'checking' | 'ok' | 'down'

function isUpStatus(body: unknown): boolean {
  if (!body || typeof body !== 'object') return false
  const status = (body as { status?: string }).status
  return typeof status === 'string' && status.toUpperCase() === 'UP'
}

async function probeOnce(signal: AbortSignal): Promise<'ok' | 'down'> {
  const res = await fetch('/actuator/health', { method: 'GET', cache: 'no-store', signal })
  if (!res.ok) return 'down'
  const body = (await res.json()) as unknown
  return isUpStatus(body) ? 'ok' : 'down'
}

export async function fetchBackendHealth(): Promise<'ok' | 'down'> {
  const attempts = 2
  for (let i = 0; i < attempts; i++) {
    try {
      const controller = new AbortController()
      const timeout = window.setTimeout(() => controller.abort(), 8000)
      const result = await probeOnce(controller.signal)
      window.clearTimeout(timeout)
      if (result === 'ok') return 'ok'
    } catch {
      /* reintento tras arranque Docker */
    }
    if (i < attempts - 1) {
      await new Promise((r) => window.setTimeout(r, 2000))
    }
  }
  return 'down'
}
