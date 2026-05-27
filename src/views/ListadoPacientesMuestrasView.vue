<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import type { PacienteConMuestras } from '../interfaces/paciente-list.interface'
import { pacienteService } from '../services/paciente.service'
import { getApiErrorMessage } from '../utils/apiErrorMessage'

const { t } = useI18n()

const rows = ref<PacienteConMuestras[]>([])
const loading = ref(true)
const errorMessage = ref<string | null>(null)

function patientLabel(p: PacienteConMuestras['paciente']): string {
  return `${p.apellido}, ${p.nombre} (${p.numeroIdentificacion})`
}

async function load() {
  loading.value = true
  errorMessage.value = null
  try {
    rows.value = await pacienteService.listConMuestras()
  } catch (err: unknown) {
    errorMessage.value = getApiErrorMessage(err, t('listado.errorCarga'))
    rows.value = []
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  void load()
})
</script>

<template>
  <div class="page">
    <div class="page__header">
      <div class="page__header-inner">
        <div class="page__icon">&#128203;</div>
        <div>
          <h1 class="page__title">{{ t('listado.pageTitle') }}</h1>
          <p class="page__subtitle">{{ t('listado.pageSubtitle') }}</p>
        </div>
      </div>
    </div>

    <div class="page__content">
      <div class="page__card">
        <div class="toolbar">
          <button type="button" class="btn-refresh" :disabled="loading" @click="load">
            {{ loading ? t('listado.recargando') : t('listado.recargar') }}
          </button>
        </div>

        <p v-if="loading" class="state-msg">{{ t('listado.cargando') }}</p>
        <p v-else-if="errorMessage" class="state-msg state-msg--error" role="alert">{{ errorMessage }}</p>
        <p v-else-if="rows.length === 0" class="state-msg">{{ t('listado.vacio') }}</p>

        <div v-else class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th scope="col">{{ t('listado.colPaciente') }}</th>
                <th scope="col">{{ t('listado.colNumeroLab') }}</th>
                <th scope="col">{{ t('listado.colTipoMuestra') }}</th>
                <th scope="col">{{ t('listado.colEstado') }}</th>
                <th scope="col">{{ t('listado.colSitio') }}</th>
                <th scope="col">{{ t('listado.colFechaToma') }}</th>
              </tr>
            </thead>
            <tbody>
              <template v-for="row in rows" :key="row.paciente.id">
                <tr v-for="(m, idx) in row.muestras" :key="m.id">
                  <td v-if="idx === 0" :rowspan="row.muestras.length" class="cell-paciente">
                    <strong>{{ patientLabel(row.paciente) }}</strong>
                    <div class="muted mono">{{ row.paciente.id }}</div>
                  </td>
                  <td class="mono num-lab">{{ m.numeroLaboratorio }}</td>
                  <td>{{ m.tipoMuestra }}</td>
                  <td>{{ m.estado }}</td>
                  <td>{{ m.sitioAnatomico }}</td>
                  <td class="muted">{{ m.fechaHoraToma }}</td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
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
  max-width: 1100px;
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
  min-height: min(70vh, 900px);
  padding: 2rem 1.5rem;
  background: var(--color-bg);
  overflow-y: auto;
}

.page__card {
  max-width: 1100px;
  margin: 0 auto;
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: 12px;
  padding: 2rem;
  box-shadow: var(--shadow);
}

.toolbar {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 1rem;
}

.btn-refresh {
  padding: 0.45rem 1rem;
  border-radius: 8px;
  border: 1px solid var(--color-border);
  background: var(--color-surface);
  font-weight: 600;
  cursor: pointer;
  font-size: 0.9rem;
}

.btn-refresh:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.state-msg {
  margin: 0.5rem 0 0;
  color: var(--color-text-secondary);
}

.state-msg--error {
  color: var(--color-danger);
}

.table-wrap {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.9rem;
}

.data-table th,
.data-table td {
  border: 1px solid var(--color-border);
  padding: 0.65rem 0.75rem;
  text-align: left;
  vertical-align: top;
}

.data-table th {
  background: var(--color-sea-100, #f0fdfa);
  font-weight: 700;
  color: var(--color-text-primary);
}

.cell-paciente {
  min-width: 220px;
  background: rgba(20, 184, 166, 0.06);
}

.muted {
  color: var(--color-text-secondary);
  font-size: 0.82rem;
}

.mono {
  font-family: ui-monospace, monospace;
}

.num-lab {
  font-weight: 700;
  color: var(--color-primary-dark);
  white-space: nowrap;
}
</style>
