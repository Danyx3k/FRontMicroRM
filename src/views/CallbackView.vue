<script setup lang="ts">
import { onMounted, unref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { useAuth0 } from '@auth0/auth0-vue'
import AppHeader from '../components/AppHeader.vue'
import { consumePostLoginTarget } from '../config/postLoginRedirect'
import { clearColaboradorSession } from '../config/colaboradorSession'
import { setExplicitLogin } from '../config/session'
import { notify } from '../services/notification.service'

const { t } = useI18n()
const router = useRouter()
const auth0 = useAuth0()

function targetFromAppState(appState: unknown, fallback: string): string {
  if (appState && typeof appState === 'object' && 'target' in appState) {
    const target = (appState as { target?: unknown }).target
    if (typeof target === 'string' && target.startsWith('/')) {
      return target
    }
  }
  return fallback
}

async function waitAuthIdle(maxMs = 15_000): Promise<void> {
  const deadline = Date.now() + maxMs
  while (unref(auth0.isLoading)) {
    if (Date.now() > deadline) break
    await new Promise((r) => setTimeout(r, 50))
  }
}

async function finishLogin(): Promise<void> {
  const search = window.location.search
  const isOAuthReturn = search.includes('code=') && search.includes('state=')
  let target = consumePostLoginTarget()

  try {
    if (isOAuthReturn) {
      const result = await auth0.handleRedirectCallback()
      target = targetFromAppState(result?.appState, target)
    }

    await waitAuthIdle()

    if (!unref(auth0.isAuthenticated)) {
      throw new Error('Auth0 no devolvió sesión autenticada tras el callback')
    }

    clearColaboradorSession()
    setExplicitLogin()
    window.history.replaceState({}, '', '/callback')
    await router.replace(target)
  } catch (err) {
    console.error('[MicroRM] Error en callback Auth0:', err)
    notify.error(t('login.auth0CallbackError'))
    await router.replace({ name: 'login', query: { error: 'callback' } })
  }
}

onMounted(() => {
  const search = window.location.search
  const isOAuthReturn = search.includes('code=') && search.includes('state=')
  // Si vuelve de Auth0 con code/state, siempre intentar handleRedirectCallback (corrige error residual en el plugin).
  if (!isOAuthReturn && unref(auth0.error)) {
    console.error('[MicroRM] Auth0:', unref(auth0.error))
    notify.error(t('login.auth0CallbackError'))
    void router.replace({ name: 'login', query: { error: 'callback' } })
    return
  }
  void finishLogin()
})
</script>

<template>
  <div class="callback-layout">
    <AppHeader variant="public" />
    <div class="callback">
      <p class="callback__text">{{ t('login.callbackWait') }}</p>
    </div>
  </div>
</template>

<style scoped>
.callback-layout {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.callback {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  background: var(--color-bg);
}

.callback__text {
  font-size: 0.95rem;
  color: var(--color-text-secondary);
}
</style>
