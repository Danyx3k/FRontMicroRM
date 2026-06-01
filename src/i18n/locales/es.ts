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
    pageSubtitle:
      'Cada paciente puede aparecer con varias filas (una por muestra y tipo). Número de laboratorio único por registro.',
    cargando: 'Cargando…',
    vacio: 'No hay pacientes con muestras registradas.',
    errorCarga: 'No se pudo cargar el listado.',
    recargar: 'Recargar',
    recargando: 'Recargando…',
    actualizando: 'Actualizando…',
    autoRefreshHint:
      'El listado se actualiza solo cada 30 s (y al volver a esta pestaña). Varios usuarios pueden registrar a la vez; cada muestra recibe un número de laboratorio único en el servidor.',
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
      nombreMax: 'El nombre no puede superar 20 caracteres.',
      apellidoRequired: 'El apellido es obligatorio.',
      apellidoMax: 'El apellido no puede superar 20 caracteres.',
      fechaNacimientoRequired: 'La fecha de nacimiento es obligatoria.',
      fechaNacimientoInvalida: 'Indique una fecha válida (no futura; edad máxima 150 años).',
      sexoRequired: 'El sexo es obligatorio.',
      epsRequired: 'La EPS es obligatoria.',
      correoFormato:
        'El correo debe ser usuario@dominio.com o usuario@dominio.co (solo letras, números y signos habituales).',
      observacionesMax: 'La observación clínica no puede superar 100 caracteres.'
    }
  },
  muestras: {
    pageTitle: 'Registro de Muestras',
    pageSubtitle:
      'Un paciente puede tener varias muestras (distinto tipo, sitio o fecha). Busque por documento y registre cada una.',
    pacienteTitle: 'Paciente',
    muestraTitle: 'Datos de la muestra',
    buscarPaciente: 'Buscar',
    buscandoPaciente: 'Buscando…',
    buscando: 'Buscando…',
    sinResultados: 'Sin coincidencias',
    pacienteNoEncontrado: 'No se encontró un paciente con ese documento.',
    edadAnios: '{edad} años',
    hintDocumentoEnter: 'Escriba el documento y pulse Enter o «Buscar».',
    muestrasRegistradasTitle: 'Muestras ya registradas de este paciente',
    muestrasRegistradasHint:
      'Puede agregar otra muestra con un tipo distinto (o el mismo, si corresponde clínicamente). Cada registro genera su propio número de laboratorio.',
    successOtraMuestra: 'Muestra registrada. Puede registrar otra para el mismo paciente.',
    correoAvisoTitulo: 'Aviso por correo',
    fields: {
      documentoPaciente: 'Documento del paciente',
      edad: 'Edad',
      tipoMuestra: 'Tipo de muestra',
      sitioAnatomico: 'Sitio anatómico',
      fechaHoraToma: 'Fecha y hora de toma',
      fechaToma: 'Fecha',
      horaToma: 'Hora'
    },
    usarAhora: 'Ahora',
    hintFechaHora: 'Elija fecha y hora en los selectores; no hace falta pulsar Enter. «Ahora» usa la fecha y hora actuales.',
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
    success: 'Registro exitoso.',
    error: 'Error al registrar. Por favor, intente nuevamente.',
    required: 'Campo obligatorio',
    sending: 'Enviando...'
  },
  login: {
    logoAlt: 'Logo San Vicente Fundación',
    appSubtitle: 'Sistema de Gestión de Laboratorio de Microbiología',
    auth0Hint:
      'El acceso se realiza con Auth0 (Universal Login). Configure callback, audience (API Identifier) y las mismas variables en el backend (AUTH0_AUDIENCE).',
    enterWithoutAuth0: 'Entrar al sistema',
    devHint:
      'Modo desarrollo sin Auth0: pulse «Entrar al sistema» para continuar. El back debe estar en http://localhost:8080 (proxy Vite → /api y /actuator).',
    backendChecking: 'Comprobando conexión con el servidor…',
    backendOk: 'API MicroRM en marcha (health en 8081; /api vía WAF en 8080).',
    backendDown: 'No se detecta el back en localhost:8080. Arranque MicroRM y pulse Reintentar.',
    backendRetry: 'Reintentar',
    callbackNote: 'Callback de desarrollo: {url} (debe coincidir en Auth0 → Allowed Callback URLs).',
    auth0Button: 'Continuar con Auth0',
    auth0MissingEnv:
      'Faltan VITE_AUTH0_DOMAIN o VITE_AUTH0_CLIENT_ID. Copie .env.example a .env y complete los valores del panel de Auth0.',
    callbackWait: 'Completando inicio de sesión…',
    auth0CallbackError:
      'No se pudo completar el inicio de sesión con Auth0. Verifique callback, audience (API) y que la API exista en el panel.',
    errorColaborador:
      'Su cuenta Auth0 no corresponde a un colaborador activo en MicroRM. Solicite el alta con su correo en el laboratorio.',
    errorSesion:
      'No se pudo validar la sesión (revise que el backend esté en marcha y AUTH_ENABLED alineado con Auth0).',
    errorCallback: 'Falló el retorno desde Auth0. Intente de nuevo.',
    loading: 'Redirigiendo…',
    footer: '© San Vicente Fundación — Uso exclusivo del personal autorizado'
  },
  errors: {
    'MRM-1099': 'Paciente registrado correctamente.',
    'MRM-2099': 'Muestra registrada correctamente.',
    'MRM-1005': 'El correo debe terminar en .com o .co y tener un formato válido.',
    'MRM-1007': 'El paciente ya existe (documento registrado).',
    'MRM-1009': 'El nombre no puede superar 20 caracteres.',
    'MRM-1010': 'El apellido no puede superar 20 caracteres.',
    'MRM-1018': 'La observación clínica no puede superar 100 caracteres.',
    'MRM-4001': 'Datos de paciente inválidos. Verifique los campos.',
    'MRM-4002': 'Datos de muestra inválidos. Verifique los campos.',
    'MRM-4003': 'El paciente ya existe en el sistema.',
    'MRM-5000': 'Error interno del servidor. Intente más tarde.',
    unknown: 'Ocurrió un error inesperado.'
  }
}
