import type { ApiCreatedResponse } from '../interfaces/api-response.interface'
import type { PacienteBusqueda } from '../interfaces/paciente-busqueda.interface'
import type { PacienteResumen, PacienteConMuestras } from '../interfaces/paciente-list.interface'
import type { RegisterPacienteRequest } from '../interfaces/paciente.interface'
import { httpService } from './http.service'

export const pacienteService = {
  register(data: RegisterPacienteRequest): Promise<ApiCreatedResponse> {
    return httpService.post<ApiCreatedResponse>('/pacientes', data)
  },

  listResumen(): Promise<PacienteResumen[]> {
    return httpService.get<PacienteResumen[]>('/pacientes/lista')
  },

  listConMuestras(): Promise<PacienteConMuestras[]> {
    return httpService.get<PacienteConMuestras[]>('/pacientes/con-muestras')
  },

  buscarPorIdentificacion(identificacion: string): Promise<PacienteBusqueda> {
    const doc = encodeURIComponent(identificacion.trim())
    return httpService.get<PacienteBusqueda>(`/pacientes/por-identificacion/${doc}`)
  }
}
