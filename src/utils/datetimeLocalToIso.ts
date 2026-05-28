/** Convierte valor de input datetime-local a ISO-8601 o null si no es válido. */
export function datetimeLocalToIso(value: string): string | null {
  const trimmed = value?.trim()
  if (!trimmed) return null
  const date = new Date(trimmed)
  if (Number.isNaN(date.getTime())) return null
  return date.toISOString()
}
