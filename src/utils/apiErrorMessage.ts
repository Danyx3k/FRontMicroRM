import type { ApiErrorResponse } from '../interfaces/api-response.interface'
import { notify } from '../services/notification.service'

const PACIENTE_NO_ENCONTRADO = 'MRM-1016'
const COLABORADOR_NO_AUTORIZADO = 'MRM-3001'

export function isColaboradorNoAutorizadoError(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false
  const o = err as ApiErrorResponse
  const code = o.codigo ?? o.code
  return code === COLABORADOR_NO_AUTORIZADO
}

export function getApiErrorCode(err: unknown): string | undefined {
  if (!err || typeof err !== 'object') return undefined
  const o = err as ApiErrorResponse
  const code = o.codigo ?? o.code
  return typeof code === 'string' && code.trim() ? code.trim() : undefined
}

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

/** Mensaje + código MRM para alertas laterales. */
export function getApiErrorDetails(
  err: unknown,
  fallback: string
): { message: string; code?: string } {
  return {
    message: getApiErrorMessage(err, fallback),
    code: getApiErrorCode(err)
  }
}

export function notifyApiError(err: unknown, fallback: string): void {
  const { message, code } = getApiErrorDetails(err, fallback)
  notify.error(message, { code })
}
