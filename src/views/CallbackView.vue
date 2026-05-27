<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import AppHeader from '../components/AppHeader.vue'

const { t } = useI18n()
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
