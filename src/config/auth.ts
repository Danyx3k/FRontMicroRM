/** Lee env de Vite de forma segura (trim, rechaza vacío y el literal "undefined"). */
function readViteEnv(name: string): string | undefined {
  const raw = (import.meta.env as Record<string, string | boolean | undefined>)[name]
  if (raw == null || typeof raw !== 'string') return undefined
  const t = raw.trim()
  if (!t || t === 'undefined') return undefined
  return t
}

export function getAuth0Domain(): string | undefined {
  return readViteEnv('VITE_AUTH0_DOMAIN')
}

export function getAuth0ClientId(): string | undefined {
  return readViteEnv('VITE_AUTH0_CLIENT_ID')
}

export function isAuth0Configured(): boolean {
  return Boolean(getAuth0Domain() && getAuth0ClientId())
}

export function auth0CallbackUrl(): string {
  return `${window.location.origin}/callback`
}
