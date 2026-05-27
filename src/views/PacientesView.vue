<script setup lang="ts">
import { useI18n } from 'vue-i18n'
import PacienteForm from '../components/PacienteForm.vue'

const { t } = useI18n()
</script>

<template>
  <div class="page">
    <div class="page__header">
      <div class="page__header-inner">
        <div class="page__icon">&#128100;</div>
        <div>
          <h1 class="page__title">{{ t('pacientes.pageTitle') }}</h1>
          <p class="page__subtitle">{{ t('pacientes.pageSubtitle') }}</p>
        </div>
      </div>
    </div>

    <div class="page__content">
      <div class="page__card">
        <PacienteForm />
      </div>
    </div>
  </div>
</template>

<style scoped>
.page {
  flex: 1 1 auto;
  min-height: 0;
  width: 100%;
  display: flex;
  flex-direction: column;
}

.page__header {
  background: var(--gradient-header);
  padding: 2.5rem 1.5rem;
}

.page__header-inner {
  max-width: 860px;
  margin: 0 auto;
  display: flex;
  align-items: center;
  gap: 1.25rem;
  color: #fff;
}

.page__icon {
  font-size: 2.5rem;
  line-height: 1;
  flex-shrink: 0;
}

.page__title {
  font-size: 1.8rem;
  font-weight: 800;
  color: #fff;
  line-height: 1.2;
}

.page__subtitle {
  font-size: 0.95rem;
  color: rgba(255, 255, 255, 0.75);
  margin-top: 0.25rem;
}

.page__content {
  flex: 1 1 auto;
  /* Evita altura 0 en cadenas flex (min-height:0 en ancestros): sin esto la tarjeta queda ~solo padding */
  min-height: min(70vh, 900px);
  padding: 2rem 1.5rem;
  background: var(--color-bg);
  overflow-y: auto;
}

.page__card {
  max-width: 860px;
  margin: 0 auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 2rem;
  box-shadow: var(--shadow);
}
</style>
