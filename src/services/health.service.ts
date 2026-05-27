/**
 * Comprueba que el back (Spring Boot) responde vía proxy Vite.
 * Usa Actuator (permitAll en MicroRM).
 */
export type BackendHealth = 'checking' | 'ok' | 'down'

export async function fetchBackendHealth(): Promise<'ok' | 'down'> {
  try {
    const res = await fetch('/actuator/health', { method: 'GET' })
    if (!res.ok) return 'down'
    const body = (await res.json()) as { status?: string }
    return body?.status === 'UP' ? 'ok' : 'down'
  } catch {
    return 'down'
  }
}
