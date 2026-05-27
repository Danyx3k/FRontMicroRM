import type { User } from '@auth0/auth0-vue'

/** Nombre visible: nombre completo, local-part del email o texto por defecto. */
export function getDisplayName(user: User | undefined | null, fallback = 'Usuario'): string {
  if (!user) return fallback
  const n = user.name?.trim()
  if (n) return n
  const email = user.email?.trim()
  if (email) return email.split('@')[0] || fallback
  return fallback
}

/**
 * Dos letras estilo Google: iniciales de nombre y apellido si hay espacio;
 * si no, las dos primeras letras del texto (p. ej. usuario de correo).
 */
export function getTwoLetterInitials(displayName: string): string {
  const t = displayName.trim()
  if (!t) return '??'
  const parts = t.split(/\s+/).filter(Boolean)
  if (parts.length >= 2) {
    const a = parts[0]!.charAt(0)
    const b = parts[parts.length - 1]!.charAt(0)
    return (a + b).toUpperCase()
  }
  const compact = t.replace(/\s+/g, '')
  if (compact.length >= 2) return compact.slice(0, 2).toUpperCase()
  return (compact.charAt(0) + compact.charAt(0)).toUpperCase()
}

/** Color de avatar estable según el nombre (variación suave estilo Google). */
export function avatarHueFromString(s: string): number {
  let h = 0
  for (let i = 0; i < s.length; i++) h = (h + s.charCodeAt(i) * (i + 1)) % 360
  return h
}
