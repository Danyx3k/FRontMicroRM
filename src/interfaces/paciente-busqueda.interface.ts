export interface PacienteBusqueda {
  id: string
  numeroIdentificacion: string
  nombre: string
  apellido: string
  fechaNacimiento: string
  edad: number
  sexo: string
  observacionClinica: string | null
}
