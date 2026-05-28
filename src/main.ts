import './styles/global.css'
import { createApp, unref } from 'vue'
import { createAuth0, type Auth0VueClient } from '@auth0/auth0-vue'
import App from './App.vue'
import router from './router'
import { i18n } from './i18n'
import { auth0AuthorizationParams, getAuth0ClientId, getAuth0Domain, isAuth0Configured } from './config/auth'
import { hasAppSession, hasExplicitLogin } from './config/session'
import { setAuthTokenGetter } from './services/http.service'

const app = createApp(App)

app.config.errorHandler = (err, _instance, info) => {
  console.error('[MicroRM][Vue]', info, err)
}

app.use(router)
app.use(i18n)

const AUTH0_GP = '$auth0'

function getAuthClient(): Auth0VueClient | undefined {
  const c = (app.config.globalProperties as Record<string, unknown>)[AUTH0_GP]
  return c as Auth0VueClient | undefined
}

function setupAuthTokenGetter(): void {
  const client = getAuthClient()
  if (!client) return
  setAuthTokenGetter(async () => {
    try {
      if (!unref(client.isAuthenticated)) return undefined
      return await client.getAccessTokenSilently({
        authorizationParams: auth0AuthorizationParams()
      })
    } catch {
      return undefined
    }
  })
}

const auth0Domain = getAuth0Domain()
const auth0ClientId = getAuth0ClientId()

if (auth0Domain && auth0ClientId) {
  app.use(
    createAuth0(
      {
        domain: auth0Domain,
        clientId: auth0ClientId,
        authorizationParams: auth0AuthorizationParams(),
        cacheLocation: 'localstorage'
      },
      {
        errorPath: '/login',
        // El callback se procesa en CallbackView.vue (evita carreras con el router)
        skipRedirectCallback: true
      }
    )
  )
  setupAuthTokenGetter()
} else if (import.meta.env.DEV) {
  console.warn(
    '[MicroRM] Auth0 desactivado: defina VITE_AUTH0_DOMAIN y VITE_AUTH0_CLIENT_ID en .env y reinicie `npm run dev`.'
  )
}

function canEnterApp(): boolean {
  if (!hasExplicitLogin()) {
    return false
  }
  if (isAuth0Configured()) {
    const client = getAuthClient()
    return !!(client && unref(client.isAuthenticated))
  }
  return hasAppSession()
}

/** Guard ligero: no bloquea el primer render (evita pantalla en blanco). */
router.beforeEach((to) => {
  if (to.name === 'callback') {
    return true
  }
  if (to.meta.public === true) {
    return true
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

app.mount('#app')
