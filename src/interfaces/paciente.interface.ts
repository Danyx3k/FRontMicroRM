export interface RegisterPacienteRequest {
  numeroIdentificacion: string
  nombre: string
  apellido: string
  fechaNacimiento: string
  codigoTipoDocumento: string
  sexo: string
  codigoEps: string
  celular?: string
  correo?: string
  observacionClinica?: string
}
