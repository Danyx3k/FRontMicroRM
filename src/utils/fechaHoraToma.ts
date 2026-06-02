/** Valor para `<input type="date">` en hora local. */
export function localDateInputValue(date = new Date()): string {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** Valor para `<input type="time">` en hora local (sin segundos). */
export function localTimeInputValue(date = new Date()): string {
  const h = String(date.getHours()).padStart(2, '0')
  const min = String(date.getMinutes()).padStart(2, '0')
  return `${h}:${min}`
}

/** Combina fecha y hora locales en ISO-8601 UTC, o null si no es válido. */
export function combineDateAndTimeToIso(date: string, time: string): string | null {
  const d = date?.trim()
  const t = time?.trim()
  if (!d || !t) return null
  const parsed = new Date(`${d}T${t}:00`)
  if (Number.isNaN(parsed.getTime())) return null
  return parsed.toISOString()
}

const ZONA_LABORATORIO = 'America/Bogota'

/**
 * Texto para tablas (p. ej. listado pacientes/muestras): siempre reloj de Colombia.
 * Acepta ISO con `Z`, con offset (`-05:00`) o el mismo instante en cualquier forma que entienda `Date`.
 */
export function formatFechaHoraTomaColombia(iso: string | null | undefined): string {
  if (iso == null || String(iso).trim() === '') return '—'
  const raw = String(iso).trim()
  const d = new Date(raw)
  if (Number.isNaN(d.getTime())) return raw
  return new Intl.DateTimeFormat('es-CO', {
    timeZone: ZONA_LABORATORIO,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(d)
}
