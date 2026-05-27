export default {
  app: {
    tagline: 'Microbiology Laboratory Management System'
  },
  nav: {
    pacientes: 'Patients',
    muestras: 'Samples',
    listado: 'Patients & samples',
    language: 'Language'
  },
  header: {
    brandAria: 'Patients — MicroRM',
    devUserLabel: 'Local user (development)'
  },
  sidebar: {
    aria: 'Main modules',
    logout: 'Log out',
    exit: 'Exit'
  },
  listado: {
    pageTitle: 'Patients & samples',
    pageSubtitle: 'Each sample shows its unique consecutive laboratory number.',
    cargando: 'Loading…',
    vacio: 'No patients with registered samples.',
    errorCarga: 'Could not load the listing.',
    recargar: 'Reload',
    recargando: 'Reloading…',
    colPaciente: 'Patient',
    colNumeroLab: 'Lab number',
    colEstado: 'Status',
    colTipoMuestra: 'Sample type',
    colSitio: 'Anatomical site',
    colFechaToma: 'Collection date/time'
  },
  pacientes: {
    pageTitle: 'Patient Registration',
    pageSubtitle: 'Complete the form using microlab catalogs (document type, sex, EPS).',
    errorCatalogos: 'Could not load catalogs.',
    edadCalculada: 'Calculated age: {edad} years',
    avisoDesdeMuestras:
      'No patient was found with that document. Register them here to continue with the sample.',
    fields: {
      numeroIdentificacion: 'Identification number',
      tipoDocumento: 'Document type',
      nombre: 'First name',
      apellido: 'Last name',
      fechaNacimiento: 'Date of birth',
      sexo: 'Sex',
      eps: 'EPS',
      celular: 'Mobile',
      correo: 'Email',
      observacionClinica: 'Clinical note'
    },
    placeholders: {
      numeroIdentificacion: 'Patient document',
      sexo: 'Select sex',
      eps: 'Select EPS',
      observacionClinica: 'Clinical note (optional)'
    },
    validation: {
      identificacionRequired: 'Identification is required.',
      nombreRequired: 'First name is required.',
      apellidoRequired: 'Last name is required.',
      fechaNacimientoRequired: 'Date of birth is required.',
      fechaNacimientoInvalida: 'Enter a valid date (not in the future; max age 150).',
      sexoRequired: 'Sex is required.',
      epsRequired: 'EPS is required.',
      observacionesMax: 'Note cannot exceed 8000 characters.'
    }
  },
  muestras: {
    pageTitle: 'Sample Registration',
    pageSubtitle: 'Look up the patient by ID document and complete the sample details.',
    pacienteTitle: 'Patient',
    muestraTitle: 'Sample details',
    buscarPaciente: 'Search',
    buscandoPaciente: 'Searching…',
    buscando: 'Searching…',
    sinResultados: 'No matches',
    pacienteNoEncontrado: 'No patient found with that document.',
    edadAnios: '{edad} years old',
    hintDocumentoEnter: 'Enter the document and press Enter or «Search».',
    fields: {
      documentoPaciente: 'Patient document',
      edad: 'Age',
      tipoMuestra: 'Sample type',
      sitioAnatomico: 'Anatomical site',
      fechaHoraToma: 'Collection date & time'
    },
    placeholders: {
      documentoPaciente: 'Identification number',
      tipoMuestra: 'Type to search (e.g. Blood culture, Urine culture)',
      sitioAnatomico: 'Type to search (e.g. Blood, Urine)'
    },
    validation: {
      pacienteNoBuscado: 'You must find the patient before registering.',
      sitioRequerido: 'Select an anatomical site from the list.',
      tipoRequerido: 'Select a sample type from the list.'
    }
  },
  forms: {
    submit: 'Register',
    reset: 'Clear Form',
    success: 'Successfully registered. Assigned ID:',
    error: 'Registration failed. Please try again.',
    required: 'Required field',
    sending: 'Sending...'
  },
  login: {
    logoAlt: 'San Vicente Fundación logo',
    appSubtitle: 'Microbiology Laboratory Management System',
    auth0Hint:
      'Sign-in uses Auth0 (Universal Login). In the Auth0 application, set the exact callback URL shown below.',
    enterWithoutAuth0: 'Enter application',
    devHint:
      'Development mode without Auth0: click «Enter application» to continue. The API should run at http://localhost:8080 (Vite proxies /api and /actuator).',
    backendChecking: 'Checking server connection…',
    backendOk: 'MicroRM server is reachable (port 8080 via proxy).',
    backendDown: 'Backend not detected at localhost:8080. Start MicroRM and tap Retry.',
    backendRetry: 'Retry',
    callbackNote: 'Dev callback URL: {url} (must match Auth0 → Allowed Callback URLs).',
    auth0Button: 'Continue with Auth0',
    auth0MissingEnv:
      'VITE_AUTH0_DOMAIN or VITE_AUTH0_CLIENT_ID is missing. Copy .env.example to .env and fill in values from the Auth0 dashboard.',
    callbackWait: 'Completing sign-in…',
    loading: 'Redirecting…',
    footer: '© San Vicente Fundación — Authorized personnel only'
  },
  errors: {
    'MRM-1099': 'Patient registered successfully.',
    'MRM-2099': 'Sample registered successfully.',
    'MRM-4001': 'Invalid patient data. Please check the fields.',
    'MRM-4002': 'Invalid sample data. Please check the fields.',
    'MRM-4003': 'Patient already exists in the system.',
    'MRM-5000': 'Internal server error. Please try again later.',
    unknown: 'An unexpected error occurred.'
  }
}
