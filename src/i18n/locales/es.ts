export default {
  app: {
    tagline: 'Sistema de Gestión de Laboratorio de Microbiología'
  },
  nav: {
    pacientes: 'Pacientes',
    muestras: 'Muestras',
    listado: 'Pacientes y muestras',
    language: 'Idioma'
  },
  header: {
    brandAria: 'Pacientes — MicroRM',
    devUserLabel: 'Usuario local (desarrollo)'
  },
  sidebar: {
    aria: 'Módulos principales',
    logout: 'Cerrar sesión',
    exit: 'Salir'
  },
  listado: {
    pageTitle: 'Pacientes y muestras',
    pageSubtitle: 'Cada muestra muestra su número de laboratorio consecutivo único.',
    cargando: 'Cargando…',
    vacio: 'No hay pacientes con muestras registradas.',
    errorCarga: 'No se pudo cargar el listado.',
    recargar: 'Recargar',
    recargando: 'Recargando…',
    colPaciente: 'Paciente',
    colNumeroLab: 'N.º laboratorio',
    colEstado: 'Estado',
    colTipoMuestra: 'Tipo de muestra',
    colSitio: 'Sitio anatómico',
    colFechaToma: 'Fecha/hora toma'
  },
  pacientes: {
    pageTitle: 'Registro de Pacientes',
    pageSubtitle: 'Complete el formulario según el esquema microlab (tipo de documento, sexo, EPS).',
    errorCatalogos: 'No se pudieron cargar los catálogos.',
    edadCalculada: 'Edad calculada: {edad} años',
    avisoDesdeMuestras:
      'No encontramos un paciente con ese documento. Regístrelo aquí para poder capturar la muestra.',
    fields: {
      numeroIdentificacion: 'Número de identificación',
      tipoDocumento: 'Tipo de documento',
      nombre: 'Nombre',
      apellido: 'Apellido',
      fechaNacimiento: 'Fecha de nacimiento',
      sexo: 'Sexo',
      eps: 'EPS',
      celular: 'Celular',
      correo: 'Correo electrónico',
      observacionClinica: 'Observación clínica'
    },
    placeholders: {
      numeroIdentificacion: 'Documento del paciente',
      sexo: 'Seleccione sexo',
      eps: 'Seleccione EPS',
      observacionClinica: 'Observación clínica (opcional)'
    },
    validation: {
      identificacionRequired: 'La identificación es obligatoria.',
      nombreRequired: 'El nombre es obligatorio.',
      apellidoRequired: 'El apellido es obligatorio.',
      fechaNacimientoRequired: 'La fecha de nacimiento es obligatoria.',
      fechaNacimientoInvalida: 'Indique una fecha válida (no futura; edad máxima 150 años).',
      sexoRequired: 'El sexo es obligatorio.',
      epsRequired: 'La EPS es obligatoria.',
      observacionesMax: 'La observación no puede superar 8000 caracteres.'
    }
  },
  muestras: {
    pageTitle: 'Registro de Muestras',
    pageSubtitle: 'Busque al paciente por documento y complete los datos de la muestra.',
    pacienteTitle: 'Paciente',
    muestraTitle: 'Datos de la muestra',
    buscarPaciente: 'Buscar',
    buscandoPaciente: 'Buscando…',
    buscando: 'Buscando…',
    sinResultados: 'Sin coincidencias',
    pacienteNoEncontrado: 'No se encontró un paciente con ese documento.',
    edadAnios: '{edad} años',
    hintDocumentoEnter: 'Escriba el documento y pulse Enter o «Buscar».',
    fields: {
      documentoPaciente: 'Documento del paciente',
      edad: 'Edad',
      tipoMuestra: 'Tipo de muestra',
      sitioAnatomico: 'Sitio anatómico',
      fechaHoraToma: 'Fecha y hora de toma'
    },
    placeholders: {
      documentoPaciente: 'Número de identificación',
      tipoMuestra: 'Escriba para buscar (ej. Hemocultivo, Urocultivo)',
      sitioAnatomico: 'Escriba para buscar (ej. Sangre, Orina)'
    },
    validation: {
      pacienteNoBuscado: 'Debe buscar y encontrar al paciente antes de registrar.',
      sitioRequerido: 'Seleccione un sitio anatómico de la lista.',
      tipoRequerido: 'Seleccione un tipo de muestra de la lista.'
    }
  },
  forms: {
    submit: 'Registrar',
    reset: 'Limpiar Formulario',
    success: 'Registro exitoso. ID asignado:',
    error: 'Error al registrar. Por favor, intente nuevamente.',
    required: 'Campo obligatorio',
    sending: 'Enviando...'
  },
  login: {
    logoAlt: 'Logo San Vicente Fundación',
    appSubtitle: 'Sistema de Gestión de Laboratorio de Microbiología',
    auth0Hint:
      'El acceso se realiza con Auth0 (Universal Login). En Auth0, configure la URL de callback exacta indicada abajo.',
    enterWithoutAuth0: 'Entrar al sistema',
    devHint:
      'Modo desarrollo sin Auth0: pulse «Entrar al sistema» para continuar. El back debe estar en http://localhost:8080 (proxy Vite → /api y /actuator).',
    backendChecking: 'Comprobando conexión con el servidor…',
    backendOk: 'Servidor MicroRM alcanzable (puerto 8080 vía proxy).',
    backendDown: 'No se detecta el back en localhost:8080. Arranque MicroRM y pulse Reintentar.',
    backendRetry: 'Reintentar',
    callbackNote: 'Callback de desarrollo: {url} (debe coincidir en Auth0 → Allowed Callback URLs).',
    auth0Button: 'Continuar con Auth0',
    auth0MissingEnv:
      'Faltan VITE_AUTH0_DOMAIN o VITE_AUTH0_CLIENT_ID. Copie .env.example a .env y complete los valores del panel de Auth0.',
    callbackWait: 'Completando inicio de sesión…',
    loading: 'Redirigiendo…',
    footer: '© San Vicente Fundación — Uso exclusivo del personal autorizado'
  },
  errors: {
    'MRM-1099': 'Paciente registrado correctamente.',
    'MRM-2099': 'Muestra registrada correctamente.',
    'MRM-4001': 'Datos de paciente inválidos. Verifique los campos.',
    'MRM-4002': 'Datos de muestra inválidos. Verifique los campos.',
    'MRM-4003': 'El paciente ya existe en el sistema.',
    'MRM-5000': 'Error interno del servidor. Intente más tarde.',
    unknown: 'Ocurrió un error inesperado.'
  }
}
