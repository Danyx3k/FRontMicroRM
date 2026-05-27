import type { ApiCreatedResponse } from '../interfaces/api-response.interface'
import type { RegisterMuestraRequest } from '../interfaces/muestra.interface'
import { httpService } from './http.service'

export const muestraService = {
  register(data: RegisterMuestraRequest): Promise<ApiCreatedResponse> {
    return httpService.post<ApiCreatedResponse>('/muestras', data)
  }
}
