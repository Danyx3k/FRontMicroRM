export interface PacienteResumen {
  id: string
  numeroIdentificacion: string
  nombre: string
  apellido: string
}

export interface MuestraResumen {
  id: string
  numeroLaboratorio: string
  tipoMuestra: string
  estado: string
  sitioAnatomico: string
  fechaHoraToma: string
}

export interface PacienteConMuestras {
  paciente: PacienteResumen
  muestras: MuestraResumen[]
}
