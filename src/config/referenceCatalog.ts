/**
 * IDs de referencia alineados con Flyway (MicroRM).
 * El usuario elige por nombre en la UI; el valor enviado a la API sigue siendo UUID.
 */
export interface CatalogOption {
  id: string
  label: string
  subtitle?: string
}

/** Tipos de muestra sembrados (V2__seed_reference_data.sql) */
export const TIPOS_MUESTRA: readonly CatalogOption[] = [
  {
    id: '00000000-0000-4000-a000-000000000001',
    label: 'Urocultivo',
    subtitle: 'URO'
  }
]

/** Medios de cultivo sembrados */
export const MEDIOS_CULTIVO: readonly CatalogOption[] = [
  {
    id: '00000000-0000-4000-a000-000000000002',
    label: 'Agar MacConkey',
    subtitle: 'MAC'
  }
]

/** Colaboradores sembrados (V3) */
export const COLABORADORES: readonly CatalogOption[] = [
  {
    id: 'd0000000-0000-4000-a000-000000000001',
    label: 'Colaborador Desarrollo',
    subtitle: 'sistema.dev · Laboratorio Central'
  }
]
