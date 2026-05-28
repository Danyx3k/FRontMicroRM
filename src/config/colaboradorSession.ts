import { computed, readonly, ref } from 'vue'
import type { ColaboradorSesion } from '../interfaces/colaborador-sesion.interface'
import { isColaboradorNoAutorizadoError } from '../utils/apiErrorMessage'
import { sesionService } from '../services/sesion.service'

const colaborador = ref<ColaboradorSesion | null>(null)
let loadPromise: Promise<boolean> | null = null

export const colaboradorState = readonly(colaborador)

export const colaboradorDisplayName = computed(() => {
  const c = colaborador.value
  if (!c) return ''
  const full = c.nombreCompleto?.trim()
  if (full) return full
  return `${c.nombre ?? ''} ${c.apellido ?? ''}`.trim()
})

export function clearColaboradorSession(): void {
  colaborador.value = null
  loadPromise = null
}

export function isColaboradorSessionReady(): boolean {
  return colaborador.value != null
}

/** Carga el colaborador vinculado al correo Auth0. Devuelve false si no está autorizado. */
export async function ensureColaboradorSession(): Promise<boolean> {
  if (!loadPromise) {
    loadPromise = (async () => {
      try {
        colaborador.value = await sesionService.getColaboradorActual()
        return true
      } catch (err: unknown) {
        colaborador.value = null
        if (isColaboradorNoAutorizadoError(err)) {
          return false
        }
        throw err
      } finally {
        loadPromise = null
      }
    })()
  }
  return loadPromise
}

export function getColaboradorId(): string | undefined {
  return colaborador.value?.idColaborador
}
