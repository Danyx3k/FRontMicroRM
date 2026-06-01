import type { ApiErrorResponse } from '../interfaces/api-response.interface'
import { getApiErrorCode, getApiErrorMessage } from './apiErrorMessage'

/** Campos del registro de paciente que pueden recibir mensaje desde el API. */
export type PacienteRegisterErrorField =
  | 'numeroIdentificacion'
  | 'correo'
  | 'nombre'
  | 'apellido'
  | 'observacionClinica'
  | 'fechaNacimiento'

const CODE_TO_FIELD: Record<string, PacienteRegisterErrorField> = {
  MRM_1007: 'numeroIdentificacion',
  MRM_4003: 'numeroIdentificacion',
  MRM_1005: 'correo',
  MRM_1009: 'nombre',
  MRM_1010: 'apellido',
  MRM_1018: 'observacionClinica'
}

/** Normaliza código MRM con guion para usar como clave interna. */
function normCode(code: string): string {
  return code.trim().replace(/-/g, '_')
}

/**
 * Asigna en `errors` el mensaje del API según código MRM (o heurística sobre `detalle` en MRM-0002).
 * @returns true si se enlazó al menos un campo del formulario.
 */
export function applyPacienteRegisterApiErrorToForm(
  errors: Partial<Record<PacienteRegisterErrorField, string | undefined>>,
  err: unknown,
  fallbackMessage: string
): boolean {
  const message = getApiErrorMessage(err, fallbackMessage)
  const rawCode = getApiErrorCode(err)
  const code = rawCode ? normCode(rawCode) : ''

  const field = code ? CODE_TO_FIELD[code] : undefined
  if (field) {
    errors[field] = message
    return true
  }

  if (code === 'MRM_0002' && err && typeof err === 'object') {
    const det = String((err as ApiErrorResponse).detalle ?? '').toLowerCase()
    if (det.includes('correo') || det.includes('email')) {
      errors.correo = message
      return true
    }
    if (det.includes('nombre')) {
      errors.nombre = message
      return true
    }
    if (det.includes('apellido')) {
      errors.apellido = message
      return true
    }
    if (det.includes('observacion')) {
      errors.observacionClinica = message
      return true
    }
    if (det.includes('fecha') || det.includes('birth') || det.includes('nacimiento')) {
      errors.fechaNacimiento = message
      return true
    }
    if (det.includes('identif') || det.includes('número') || det.includes('numero')) {
      errors.numeroIdentificacion = message
      return true
    }
  }

  return false
}
