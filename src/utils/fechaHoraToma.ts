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
