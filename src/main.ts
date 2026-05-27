import './styles/global.css'
import { createApp, unref } from 'vue'
import { createAuth0, type Auth0VueClient } from '@auth0/auth0-vue'
import App from './App.vue'
import router from './router'
import { i18n } from './i18n'
import { auth0CallbackUrl, getAuth0ClientId, getAuth0Domain, isAuth0Configured } from './config/auth'
import { hasAppSession } from './config/session'

const app = createApp(App)

app.config.errorHandler = (err, _instance, info) => {
  console.error('[MicroRM][Vue]', info, err)
}

app.use(router)
app.use(i18n)

const auth0Domain = getAuth0Domain()
const auth0ClientId = getAuth0ClientId()

if (auth0Domain && auth0ClientId) {
  app.use(
    createAuth0({
      domain: auth0Domain,
      clientId: auth0ClientId,
      authorizationParams: {
        redirect_uri: auth0CallbackUrl()
      },
      cacheLocation: 'localstorage'
    })
  )
} else if (import.meta.env.DEV) {
  // Evita confusión con https://undefined/authorize cuando falta .env o no se reinició Vite
  console.warn(
    '[MicroRM] Auth0 desactivado: defina VITE_AUTH0_DOMAIN y VITE_AUTH0_CLIENT_ID en .env y reinicie `npm run dev`.'
  )
}

const AUTH0_GP = '$auth0'

function getAuthClient(): Auth0VueClient | undefined {
  const c = (app.config.globalProperties as Record<string, unknown>)[AUTH0_GP]
  return c as Auth0VueClient | undefined
}

async function waitAuthReady(client: Auth0VueClient | undefined): Promise<void> {
  if (!client) return
  while (unref(client.isLoading)) {
    await new Promise((r) => setTimeout(r, 30))
  }
}

/** Puede usar la app: Auth0 activo o sesión local tras login. */
function canEnterApp(): boolean {
  if (isAuth0Configured()) {
    const client = getAuthClient()
    return !!(client && unref(client.isAuthenticated))
  }
  return hasAppSession()
}

function resolvePostLoginPath(redirect: unknown): string {
  if (typeof redirect === 'string' && redirect.startsWith('/')) {
    return redirect
  }
  return '/pacientes'
}

router.beforeEach(async (to) => {
  if (to.meta.public === true) {
    if (to.name === 'login') {
      const client = getAuthClient()
      await waitAuthReady(client)

      if (isAuth0Configured() && client && unref(client.isAuthenticated)) {
        const path = resolvePostLoginPath(to.query.redirect)
        return { path, replace: true }
      }

      if (!isAuth0Configured() && hasAppSession()) {
        const path = resolvePostLoginPath(to.query.redirect)
        return { path, replace: true }
      }
    }
    return true
  }

  if (isAuth0Configured()) {
    const client = getAuthClient()
    await waitAuthReady(client)
  }

  if (!canEnterApp()) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
      replace: true
    }
  }

  return true
})

router
  .isReady()
  .then(() => {
    app.mount('#app')
  })
  .catch((err: unknown) => {
    console.error('[MicroRM] Error al preparar el enrutador:', err)
    const root = document.getElementById('app')
    if (root) {
      root.innerHTML =
        '<p style="padding:2rem;font-family:system-ui,sans-serif;color:#1a1a1a;background:#fff">' +
        'No se pudo cargar la aplicación. Abra la consola del navegador (F12) para ver el detalle del error.' +
        '</p>'
    }
  })
