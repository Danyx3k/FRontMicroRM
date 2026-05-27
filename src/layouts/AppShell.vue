<script setup lang="ts">
import { inject, onMounted, onUnmounted } from 'vue'
import { RouterView } from 'vue-router'
import { AUTH0_INJECTION_KEY } from '@auth0/auth0-vue'
import type { Auth0VueClient } from '@auth0/auth0-vue'
import AppHeader from '../components/AppHeader.vue'
import AppSidebar from '../components/AppSidebar.vue'
import { setAuthTokenGetter } from '../services/http.service'

const auth0 = inject<Auth0VueClient | null>(AUTH0_INJECTION_KEY, null)

onMounted(() => {
  if (!auth0) return
  setAuthTokenGetter(async () => {
    try {
      return await auth0.getAccessTokenSilently()
    } catch {
      return undefined
    }
  })
})

onUnmounted(() => {
  setAuthTokenGetter(null)
})
</script>

<template>
  <div class="shell">
    <AppHeader variant="app" class="shell__header" />
    <div class="shell__row">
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

/* El componente de ruta ocupa alto real dentro del flex (evita “pantalla en blanco”) */
.shell__outlet {
  flex: 1 1 auto;
  display: flex;
  flex-direction: column;
  min-height: 0;
  width: 100%;
}
</style>
