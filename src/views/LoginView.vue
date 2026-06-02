<script setup lang="ts">
import { AUTH0_INJECTION_KEY } from '@auth0/auth0-vue'
import type { Auth0VueClient } from '@auth0/auth0-vue'
import { computed, inject, onMounted, ref, unref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { BRAND_LOGO_SRC } from '../config/branding'
import { auth0AuthorizationParams, auth0CallbackUrl, isAuth0Configured } from '../config/auth'
import { setPostLoginTarget } from '../config/postLoginRedirect'
import { hasAppSession, hasExplicitLogin, setAppSession, setExplicitLogin } from '../config/session'
import AppHeader from '../components/AppHeader.vue'
import { fetchBackendHealth, type BackendHealth } from '../services/health.service'

const { t } = useI18n()
const route = useRoute()
const router = useRouter()
/** Inyectado por createAuth0; null si Auth0 no está registrado (sin .env). */
const auth0 = inject<Auth0VueClient | null>(AUTH0_INJECTION_KEY, null)

/** Logo de login: institucional cuadrado; reserva de respaldo si falla la carga. */
const logoCandidates = [BRAND_LOGO_SRC, '/logo-sanvicente.svg']
const logoSrc = ref(logoCandidates[0]!)
const loading = ref(false)
const backend = ref<BackendHealth>('checking')

const primaryCtaLabel = computed(() =>
  isAuth0Configured() ? t('login.auth0Button') : t('login.enterWithoutAuth0')
)

const loginErrorMessage = computed(() => {
  const err = route.query.error
  if (err === 'colaborador') return t('login.errorColaborador')
  if (err === 'sesion') return t('login.errorSesion')
  if (err === 'callback') return t('login.errorCallback')
  return null
})

function onLogoError() {
  const i = logoCandidates.indexOf(logoSrc.value)
  if (i < logoCandidates.length - 1) logoSrc.value = logoCandidates[i + 1]!
}

async function probeBackend() {
  backend.value = 'checking'
  backend.value = await fetchBackendHealth()
}

onMounted(() => {
  void probeBackend()

  if (isAuth0Configured() && auth0 && unref(auth0.isAuthenticated) && hasExplicitLogin()) {
    const target = resolvePostLoginPath(route.query.redirect)
    void router.replace(target)
  } else if (!isAuth0Configured() && hasAppSession() && hasExplicitLogin()) {
    const target = resolvePostLoginPath(route.query.redirect)
    void router.replace(target)
  }
})

async function handlePrimaryAction() {
  loading.value = true
  const target = resolvePostLoginPath(route.query.redirect)

  try {
    if (isAuth0Configured() && auth0) {
      setPostLoginTarget(target)
      await auth0.loginWithRedirect({
        appState: { target },
        authorizationParams: {
          ...auth0AuthorizationParams(),
          prompt: 'login'
        }
      })
      return
    }
    if (isAuth0Configured() && !auth0) {
      console.error('[MicroRM] Auth0 configurado en .env pero el cliente no está disponible. Reinicie Vite.')
      return
    }
    setAppSession()
    await router.replace(target)
  } catch (err) {
    console.error('[MicroRM] Error al redirigir a Auth0:', err)
  } finally {
    loading.value = false
  }
}

function resolvePostLoginPath(redirect: unknown): string {
  if (typeof redirect === 'string' && redirect.startsWith('/')) {
    return redirect
  }
  return '/pacientes'
}
</script>

<template>
  <div class="login-layout">
    <AppHeader variant="public" />
    <div class="login-page">
      <div class="login-card">
      <div class="login-card__logo">
        <img
          :src="logoSrc"
          :alt="t('login.logoAlt')"
          class="login-card__logo-img"
          width="280"
          height="100"
          decoding="async"
          @error="onLogoError"
        />
      </div>

      <div class="login-card__divider" />

      <div class="login-card__app">
        <span class="login-card__app-icon">&#9879;</span>
        <span class="login-card__app-name">MicroRM</span>
        <span class="login-card__app-sub">{{ t('login.appSubtitle') }}</span>
      </div>

      <div class="login-card__status" role="status">
        <span v-if="backend === 'checking'" class="login-card__status-dot login-card__status-dot--pulse" />
        <span
          v-else
          class="login-card__status-dot"
          :class="{
            'login-card__status-dot--ok': backend === 'ok',
            'login-card__status-dot--down': backend === 'down'
          }"
        />
        <span class="login-card__status-text">
          <template v-if="backend === 'checking'">{{ t('login.backendChecking') }}</template>
          <template v-else-if="backend === 'ok'">{{ t('login.backendOk') }}</template>
          <template v-else>{{ t('login.backendDown') }}</template>
        </span>
        <button type="button" class="login-card__status-retry" @click="probeBackend">
          {{ t('login.backendRetry') }}
        </button>
      </div>

      <p v-if="loginErrorMessage" class="login-card__error" role="alert">{{ loginErrorMessage }}</p>

      <p class="login-card__hint">{{ isAuth0Configured() ? t('login.auth0Hint') : t('login.devHint') }}</p>

      <div v-if="isAuth0Configured()" class="login-card__note login-card__note--muted">
        {{ t('login.callbackNote', { url: auth0CallbackUrl() }) }}
      </div>

      <button type="button" class="login-form__btn" :disabled="loading" @click="handlePrimaryAction">
        <span v-if="loading">{{ t('login.loading') }}</span>
        <span v-else>{{ primaryCtaLabel }}</span>
      </button>

      <p class="login-card__footer">{{ t('login.footer') }}</p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.login-page {
  flex: 1;
  min-height: 0;
  background: var(--gradient-login);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1.5rem;
}

.login-card {
  background: #ffffff;
  border-radius: 16px;
  box-shadow:
    0 6px 28px rgba(12, 72, 64, 0.1),
    0 2px 8px rgba(13, 148, 136, 0.08);
  padding: 2.5rem 2.25rem 2rem;
  width: 100%;
  max-width: 440px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
}

.login-card__logo {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 88px;
  width: 100%;
}

.login-card__logo-img {
  max-height: 160px;
  max-width: 100%;
  width: auto;
  height: auto;
  object-fit: contain;
}

.login-card__divider {
  width: 100%;
  height: 1px;
  background: linear-gradient(90deg, transparent, rgba(20, 184, 166, 0.35), transparent);
}

.login-card__app {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.25rem;
}

.login-card__app-icon {
  font-size: 2rem;
  line-height: 1;
  color: var(--color-sea-600);
}

.login-card__app-name {
  font-size: 1.6rem;
  font-weight: 800;
  color: var(--color-primary-dark);
  letter-spacing: -0.5px;
}

.login-card__app-sub {
  font-size: 0.82rem;
  color: var(--color-text-muted);
  text-align: center;
  line-height: 1.4;
}

.login-card__status {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem 0.65rem;
  width: 100%;
  padding: 0.55rem 0.75rem;
  border-radius: 8px;
  background: var(--color-bg-muted);
  border: 1px solid var(--color-border);
  font-size: 0.82rem;
  color: var(--color-text-secondary);
}

.login-card__status-dot {
  width: 0.5rem;
  height: 0.5rem;
  border-radius: 50%;
  flex-shrink: 0;
  background: var(--color-text-muted);
}

.login-card__status-dot--pulse {
  animation: pulse 1.2s ease-in-out infinite;
}

.login-card__status-dot--ok {
  background: var(--color-success);
}

.login-card__status-dot--down {
  background: var(--color-danger);
}

@keyframes pulse {
  0%,
  100% {
    opacity: 0.35;
  }
  50% {
    opacity: 1;
  }
}

.login-card__status-text {
  flex: 1;
  min-width: 0;
  line-height: 1.35;
}

.login-card__status-retry {
  margin-left: auto;
  padding: 0.2rem 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  background: var(--color-surface);
  color: var(--color-sea-700);
  cursor: pointer;
}

.login-card__status-retry:hover {
  border-color: var(--color-sea-500);
}

.login-card__error {
  width: 100%;
  margin: 0;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
  font-size: 0.88rem;
  line-height: 1.5;
  text-align: center;
}

.login-card__hint {
  font-size: 0.88rem;
  color: var(--color-text-secondary);
  text-align: center;
  line-height: 1.55;
}

.login-card__note {
  width: 100%;
  font-size: 0.75rem;
  line-height: 1.45;
  padding: 0.5rem 0.65rem;
  border-radius: 6px;
  text-align: center;
}

.login-card__note--muted {
  background: var(--color-sea-100);
  color: var(--color-sea-800);
  border: 1px solid rgba(20, 184, 166, 0.25);
}

.login-form__btn {
  width: 100%;
  padding: 0.85rem;
  background: var(--color-primary);
  color: #fff;
  border: none;
  border-radius: 8px;
  font-size: 1rem;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s, transform 0.1s;
  font-family: inherit;
  letter-spacing: 0.25px;
}

.login-form__btn:hover:not(:disabled) {
  background: var(--color-accent-hover);
  transform: translateY(-1px);
}

.login-form__btn:disabled {
  opacity: 0.65;
  cursor: not-allowed;
}

.login-card__footer {
  font-size: 0.78rem;
  color: var(--color-text-muted);
  text-align: center;
  line-height: 1.5;
  margin-top: 0.25rem;
}
</style>
