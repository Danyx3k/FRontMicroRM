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

/**
 * API Identifier de Auth0; debe coincidir con AUTH0_AUDIENCE del backend.
 * Si el API exige JWT de recurso y esto falta, el login en Auth0 puede funcionar pero /sesion fallará (401).
 */
export function getAuth0Audience(): string | undefined {
  return readViteEnv('VITE_AUTH0_AUDIENCE')
}

export function isAuth0Configured(): boolean {
  return Boolean(getAuth0Domain() && getAuth0ClientId())
}

export function auth0CallbackUrl(): string {
  return `${window.location.origin}/callback`
}

/** Parámetros comunes de authorize (login, refresh y obtención de token). */
export function auth0AuthorizationParams(extra?: Record<string, string>): {
  redirect_uri: string
  audience?: string
  scope?: string
  prompt?: string
} {
  const params: {
    redirect_uri: string
    audience?: string
    scope?: string
    prompt?: string
  } = {
    redirect_uri: auth0CallbackUrl(),
    scope: 'openid profile email',
    ...extra
  }
  const audience = getAuth0Audience()
  if (audience) {
    params.audience = audience
  }
  return params
}
