/** Sesión local tras pasar por la pantalla de inicio (modo sin Auth0). */
const STORAGE_KEY = 'microrm_app_session'
/** El usuario pasó por login en esta pestaña (evita saltar login por caché de Auth0). */
const EXPLICIT_LOGIN_KEY = 'microrm_explicit_login'

export function setAppSession(): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, '1')
    sessionStorage.setItem(EXPLICIT_LOGIN_KEY, '1')
  } catch {
    /* ignore */
  }
}

export function setExplicitLogin(): void {
  try {
    sessionStorage.setItem(EXPLICIT_LOGIN_KEY, '1')
  } catch {
    /* ignore */
  }
}

export function clearAppSession(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
    sessionStorage.removeItem(EXPLICIT_LOGIN_KEY)
  } catch {
    /* ignore */
  }
}

export function hasAppSession(): boolean {
  try {
    return sessionStorage.getItem(STORAGE_KEY) === '1'
  } catch {
    return false
  }
}

export function hasExplicitLogin(): boolean {
  try {
    return sessionStorage.getItem(EXPLICIT_LOGIN_KEY) === '1'
  } catch {
    return false
  }
}
