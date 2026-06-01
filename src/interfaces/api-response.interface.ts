/** Respuesta del POST /muestras: vista previa del aviso por correo (misma lógica que el envío tras commit). */
export interface CorreoNotificacionMuestraDto {
  estado: 'PROGRAMADO' | 'OM_SIN_GATEWAY' | 'OM_SIN_DESTINATARIO'
  destinatarios: string[]
  mensajeUsuario: string
}

/** Respuesta exitosa POST (records Java: codigo, mensaje, idPaciente | idMuestra) */
export interface ApiCreatedResponse {
  codigo: string
  mensaje: string
  idPaciente?: string
  idMuestra?: string
  /** Solo en registro de muestra (MicroRM API). */
  correoNotificacion?: CorreoNotificacionMuestraDto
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

/** Mensaje de éxito para el usuario (sin UUID; usa el texto del API si viene). */
export function resolveApiSuccessMessage(res: ApiCreatedResponse, fallback: string): string {
  const msg = res.mensaje?.trim()
  return msg || fallback
}

export interface ApiErrorResponse {
  code?: string
  message?: string
  codigo?: string
  mensaje?: string
  detalle?: string
  errors?: Record<string, string>
}
