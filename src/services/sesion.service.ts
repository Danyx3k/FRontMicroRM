import type { ColaboradorSesion } from '../interfaces/colaborador-sesion.interface'
import { httpService } from './http.service'

export const sesionService = {
  getColaboradorActual(): Promise<ColaboradorSesion> {
    return httpService.get<ColaboradorSesion>('/sesion/colaborador')
  }
}
