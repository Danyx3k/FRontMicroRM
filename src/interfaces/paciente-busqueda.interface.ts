import type { MuestraResumen } from './paciente-list.interface'

export interface PacienteBusqueda {
  id: string
  numeroIdentificacion: string
  nombre: string
  apellido: string
  fechaNacimiento: string
  edad: number
  sexo: string
  observacionClinica: string | null
  /** Muestras ya registradas (un paciente puede tener varias, de distinto tipo). */
  muestras: MuestraResumen[]
}
