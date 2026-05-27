/** Respuesta exitosa POST (records Java: codigo, mensaje, idPaciente | idMuestra) */
export interface ApiCreatedResponse {
  codigo: string
  mensaje: string
  idPaciente?: string
  idMuestra?: string
}

/** @deprecated Prefer ApiCreatedResponse; se mantiene por compatibilidad con nombres en inglés */
export interface ApiSuccessResponse {
  code?: string
  message?: string
  id?: string
  codigo?: string
  mensaje?: string
  idPaciente?: string
  idMuestra?: string
}

export function getCreatedEntityId(r: ApiCreatedResponse | ApiSuccessResponse | null): string | undefined {
  if (!r) return undefined
  return r.idPaciente ?? r.idMuestra ?? r.id
}

export interface ApiErrorResponse {
  code?: string
  message?: string
  codigo?: string
  mensaje?: string
  detalle?: string
  errors?: Record<string, string>
}
