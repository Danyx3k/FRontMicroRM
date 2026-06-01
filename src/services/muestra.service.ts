import type { ApiCreatedResponse } from '../interfaces/api-response.interface'
import type { RegisterMuestraRequest } from '../interfaces/muestra.interface'
import { httpService } from './http.service'

/** POST /muestras incluye siempre `correoNotificacion` cuando el API es MicroRM ≥ respuesta enriquecida. */
export type RegisterMuestraApiResponse = ApiCreatedResponse & {
  correoNotificacion: NonNullable<ApiCreatedResponse['correoNotificacion']>
}

export const muestraService = {
  register(data: RegisterMuestraRequest): Promise<RegisterMuestraApiResponse> {
    return httpService.post<RegisterMuestraApiResponse>('/muestras', data)
  }
}
