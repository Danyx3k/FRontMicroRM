import type { ApiErrorResponse } from '../interfaces/api-response.interface'

const PACIENTE_NO_ENCONTRADO = 'MRM-1016'

export function isPacienteNoEncontradoError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const o = err as ApiErrorResponse
  const code = o.codigo ?? o.code
  return code === PACIENTE_NO_ENCONTRADO
}

export function getApiErrorMessage(err: unknown, fallback: string): string {
  if (!err || typeof err !== 'object') return fallback
  const o = err as ApiErrorResponse
  if (typeof o.mensaje === 'string' && o.mensaje.trim()) return o.mensaje
  if (typeof o.message === 'string' && o.message.trim()) return o.message
  if (typeof o.detalle === 'string' && o.detalle.trim()) return o.detalle
  return fallback
}
