<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { RouterView } from 'vue-router'
import AppHeader from '../components/AppHeader.vue'
import AppSidebar from '../components/AppSidebar.vue'
import { clearColaboradorSession, ensureColaboradorSession } from '../config/colaboradorSession'
import { clearAppSession } from '../config/session'
import { notify } from '../services/notification.service'
import { getApiErrorMessage, isColaboradorNoAutorizadoError } from '../utils/apiErrorMessage'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()
const router = useRouter()
const sessionReady = ref(false)

onMounted(() => {
  void (async () => {
    try {
      const ok = await Promise.race([
        ensureColaboradorSession(),
        new Promise<boolean>((_, reject) => {
          window.setTimeout(() => reject(new Error('timeout')), 10_000)
        })
      ])
      if (!ok) {
        notify.error(
          'Usuario no autorizado. Debe iniciar sesión con un colaborador activo registrado en el laboratorio.',
          { code: 'MRM-3001' }
        )
        clearColaboradorSession()
        clearAppSession()
        await router.replace({ name: 'login', query: { error: 'colaborador' } })
        return
      }
    } catch (err: unknown) {
      notify.error(getApiErrorMessage(err, 'No se pudo validar el colaborador. Compruebe que el API esté en marcha.'), {
        code: isColaboradorNoAutorizadoError(err) ? 'MRM-3001' : undefined
      })
      clearColaboradorSession()
      clearAppSession()
      await router.replace({ name: 'login', query: { error: 'sesion' } })
      return
    }
    sessionReady.value = true
  })()
})
</script>

<template>
  <div class="shell">
    <AppHeader variant="app" class="shell__header" />
    <div v-if="!sessionReady" class="shell__loading">
      <p>{{ t('login.callbackWait') }}</p>
    </div>
    <div v-else class="shell__row">
      <AppSidebar class="shell__sidebar" />
      <div class="shell__main">
        <div class="shell__main-inner">
          <div class="shell__outlet">
            <RouterView />
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  align-items: stretch;
}

.shell__header {
  flex-shrink: 0;
}

.shell__loading {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-text-secondary);
  font-size: 0.95rem;
}

.shell__row {
  flex: 1;
  display: flex;
  min-height: 0;
  align-items: stretch;
}

.shell__sidebar {
  flex-shrink: 0;
}

.shell__main {
  flex: 1;
  min-width: 0;
  min-height: 0;
  display: flex;
  flex-direction: column;
  background: var(--color-bg);
}

.shell__main-inner {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
}

.shell__outlet {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  width: 100%;
}
</style>
