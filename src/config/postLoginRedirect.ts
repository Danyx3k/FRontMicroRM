const STORAGE_KEY = 'microrm.postLoginTarget'

/** Guarda la ruta a abrir tras Auth0 (login + callback). */
export function setPostLoginTarget(path: string): void {
  if (path.startsWith('/')) {
    sessionStorage.setItem(STORAGE_KEY, path)
  }
}

/** Lee y borra la ruta pendiente; si no hay, devuelve el fallback. */
export function consumePostLoginTarget(fallback = '/pacientes'): string {
  const stored = sessionStorage.getItem(STORAGE_KEY)
  sessionStorage.removeItem(STORAGE_KEY)
  if (stored && stored.startsWith('/')) {
    return stored
  }
  return fallback
}
