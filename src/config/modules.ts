/**
 * Módulos de la aplicación: navegación por nombre de ruta (vue-router), no por UUID.
 */
export type AppModuleRouteName = 'pacientes' | 'muestras' | 'pacientesConMuestras'

export interface AppModule {
  /** Nombre de ruta registrado en vue-router */
  routeName: AppModuleRouteName
  /** Ruta absoluta (coincide con children del layout) */
  to: string
  /** Clave i18n bajo `nav.*` */
  labelKey: 'nav.pacientes' | 'nav.muestras' | 'nav.listado'
  icon: string
}

export const APP_MODULES: readonly AppModule[] = [
  { routeName: 'pacientes', to: '/pacientes', labelKey: 'nav.pacientes', icon: '👤' },
  { routeName: 'muestras', to: '/muestras', labelKey: 'nav.muestras', icon: '🧪' },
  {
    routeName: 'pacientesConMuestras',
    to: '/listado',
    labelKey: 'nav.listado',
    icon: '📋'
  }
] as const
