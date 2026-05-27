/** Sesión local tras pasar por la pantalla de inicio (modo sin Auth0). */
const STORAGE_KEY = 'microrm_app_session'

export function setAppSession(): void {
  try {
    sessionStorage.setItem(STORAGE_KEY, '1')
  } catch {
    /* ignore */
  }
}

export function clearAppSession(): void {
  try {
    sessionStorage.removeItem(STORAGE_KEY)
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
