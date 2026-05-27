<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import { useI18n } from 'vue-i18n'
import { APP_MODULES } from '../config/modules'
import { supportedLocales } from '../i18n'

const { t, locale } = useI18n()
const route = useRoute()

function setLocale(lang: string) {
  locale.value = lang
}
</script>

<template>
  <aside class="sidebar" role="navigation" :aria-label="t('sidebar.aria')">
    <div class="sidebar__brand">
      <span class="sidebar__brand-icon">&#9879;</span>
      <div class="sidebar__brand-text">
        <span class="sidebar__brand-name">MicroRM</span>
        <span class="sidebar__brand-sub">{{ t('app.tagline') }}</span>
      </div>
    </div>

    <nav class="sidebar__nav">
      <RouterLink
        v-for="mod in APP_MODULES"
        :key="mod.routeName"
        :to="{ name: mod.routeName }"
        class="sidebar__link"
        :class="{ 'sidebar__link--active': route.name === mod.routeName }"
      >
        <span class="sidebar__link-icon" aria-hidden="true">{{ mod.icon }}</span>
        <span>{{ t(mod.labelKey) }}</span>
      </RouterLink>
    </nav>

    <div class="sidebar__footer">
      <div class="sidebar__lang" :aria-label="t('nav.language')">
        <button
          v-for="lang in supportedLocales"
          :key="lang"
          type="button"
          class="sidebar__lang-btn"
          :class="{ 'sidebar__lang-btn--active': locale === lang }"
          @click="setLocale(lang)"
        >
          {{ lang.toUpperCase() }}
        </button>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.sidebar {
  width: 260px;
  background: var(--gradient-sidebar);
  color: #ecfdf5;
  display: flex;
  flex-direction: column;
  padding: 1.25rem 0;
  box-shadow: 4px 0 24px rgba(0, 0, 0, 0.08);
}

.sidebar__brand {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0 1.1rem 1.5rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.12);
}

.sidebar__brand-icon {
  font-size: 1.75rem;
  line-height: 1;
  color: var(--color-brand-accent, #a4c639);
}

.sidebar__brand-text {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.sidebar__brand-name {
  font-weight: 800;
  font-size: 1.15rem;
  letter-spacing: -0.02em;
}

.sidebar__brand-sub {
  font-size: 0.7rem;
  line-height: 1.35;
  color: rgba(236, 253, 245, 0.72);
}

.sidebar__nav {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
  padding: 1.25rem 0.65rem;
  flex: 1;
}

.sidebar__link {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  padding: 0.65rem 0.85rem;
  border-radius: 8px;
  color: rgba(255, 255, 255, 0.88);
  text-decoration: none;
  font-weight: 600;
  font-size: 0.92rem;
  transition: background 0.15s, color 0.15s;
}

.sidebar__link:hover {
  background: rgba(255, 255, 255, 0.08);
  color: #fff;
}

.sidebar__link--active {
  background: rgba(20, 184, 166, 0.18);
  color: #ecfccb;
  border-left: 3px solid var(--color-brand-accent, #a4c639);
  margin-left: -3px;
}

.sidebar__link-icon {
  font-size: 1.1rem;
  width: 1.5rem;
  text-align: center;
}

.sidebar__footer {
  padding: 1rem 1.1rem 0;
  border-top: 1px solid rgba(255, 255, 255, 0.12);
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.sidebar__lang {
  display: flex;
  gap: 0.35rem;
}

.sidebar__lang-btn {
  flex: 1;
  padding: 0.35rem 0.5rem;
  border-radius: 6px;
  border: 1px solid rgba(255, 255, 255, 0.25);
  background: transparent;
  color: rgba(255, 255, 255, 0.85);
  font-size: 0.75rem;
  font-weight: 700;
  cursor: pointer;
}

.sidebar__lang-btn--active {
  background: rgba(20, 184, 166, 0.28);
  border-color: rgba(94, 234, 212, 0.55);
  color: #fff;
}
</style>
