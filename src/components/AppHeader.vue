<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { computed, inject, unref } from 'vue'
import { useRouter } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { AUTH0_INJECTION_KEY } from '@auth0/auth0-vue'
import type { Auth0VueClient } from '@auth0/auth0-vue'
import { BRAND_LOGO_SRC } from '../config/branding'
import { isAuth0Configured } from '../config/auth'
import { clearAppSession, hasAppSession } from '../config/session'
import { clearColaboradorSession, colaboradorDisplayName } from '../config/colaboradorSession'
import { getTwoLetterInitials, avatarHueFromString } from '../utils/userDisplay'

const props = withDefaults(
  defineProps<{
    /** `app`: logo + usuario + cerrar sesión. `public`: solo logo (p. ej. login). */
    variant?: 'app' | 'public'
  }>(),
  { variant: 'app' }
)

const { t } = useI18n()
const router = useRouter()
const auth0 = inject<Auth0VueClient | null>(AUTH0_INJECTION_KEY, null)
const authEnabled = isAuth0Configured() && !!auth0

const showUserBlock = computed(() => {
  if (props.variant !== 'app') return false
  if (authEnabled && auth0 && unref(auth0.isAuthenticated)) return true
  if (!authEnabled && hasAppSession()) return true
  return false
})

const displayName = computed(() => {
  const colaboradorNombre = colaboradorDisplayName.value
  if (colaboradorNombre) {
    return colaboradorNombre
  }
  if (!authEnabled && hasAppSession()) {
    return t('header.devUserLabel')
  }
  return 'Usuario'
})

const initials = computed(() => getTwoLetterInitials(displayName.value))

const avatarStyle = computed(() => {
  const hue = avatarHueFromString(displayName.value)
  return {
    background: `linear-gradient(135deg, hsl(${hue}, 52%, 42%) 0%, hsl(${(hue + 40) % 360}, 55%, 36%) 100%)`
  }
})

async function handleLogout() {
  clearColaboradorSession()
  clearAppSession()
  if (!auth0 || !authEnabled) {
    await router.push({ name: 'login' })
    return
  }
  await auth0.logout({
    logoutParams: {
      returnTo: `${window.location.origin}/login`
    }
  })
}
</script>

<template>
  <header class="app-header" role="banner">
    <div class="app-header__inner">
      <RouterLink :to="{ name: 'pacientes' }" class="app-header__brand" :aria-label="t('header.brandAria')">
        <img
          class="app-header__logo"
          :src="BRAND_LOGO_SRC"
          :alt="t('login.logoAlt')"
          width="48"
          height="48"
          decoding="async"
        />
        <span class="app-header__title">MicroRM</span>
      </RouterLink>

      <div class="app-header__end">
        <div v-if="showUserBlock" class="app-header__user">
        <div class="app-header__avatar" :style="avatarStyle" :title="displayName" aria-hidden="true">
          {{ initials }}
        </div>
        <span class="app-header__name" :title="displayName">{{ displayName }}</span>
        <button type="button" class="app-header__logout" @click="handleLogout">
          {{ authEnabled ? t('sidebar.logout') : t('sidebar.exit') }}
        </button>
        </div>
      </div>
    </div>
  </header>
</template>

<style scoped>
.app-header {
  flex-shrink: 0;
  background: var(--color-surface);
  border-bottom: 1px solid var(--color-border);
  box-shadow: var(--shadow);
  z-index: 20;
}

.app-header__inner {
  max-width: 100%;
  margin: 0 auto;
  padding: 0.5rem 1rem;
  display: grid;
  grid-template-columns: 1fr auto 1fr;
  align-items: center;
  gap: 0.75rem;
  min-height: 56px;
}

.app-header__brand {
  grid-column: 2;
  justify-self: center;
  display: flex;
  align-items: center;
  gap: 0.65rem;
  text-decoration: none;
  color: var(--color-text-primary);
}

.app-header__end {
  grid-column: 3;
  justify-self: end;
  display: flex;
  align-items: center;
  min-width: 0;
}

.app-header__brand:hover .app-header__title {
  color: var(--color-sea-700);
}

.app-header__logo {
  width: 44px;
  height: 44px;
  object-fit: contain;
  border-radius: 10px;
  flex-shrink: 0;
}

.app-header__title {
  font-weight: 800;
  font-size: 1.1rem;
  letter-spacing: -0.02em;
  color: var(--color-primary-dark);
  transition: color 0.15s;
}

.app-header__user {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex-shrink: 0;
}

.app-header__name {
  max-width: 200px;
  font-size: 0.9rem;
  font-weight: 600;
  color: var(--color-text-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (max-width: 640px) {
  .app-header__name {
    display: none;
  }
}

.app-header__avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.85rem;
  font-weight: 700;
  color: #fff;
  letter-spacing: 0.02em;
  flex-shrink: 0;
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.22);
}

.app-header__logout {
  padding: 0.45rem 0.85rem;
  border-radius: 999px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  color: var(--color-sea-800);
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition:
    background 0.15s,
    border-color 0.15s;
}

.app-header__logout:hover {
  background: var(--color-sea-100);
  border-color: var(--color-sea-500);
}
</style>
