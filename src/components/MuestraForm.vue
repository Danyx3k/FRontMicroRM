<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import type { RegisterMuestraRequest } from '../interfaces/muestra.interface'
import type { PacienteBusqueda } from '../interfaces/paciente-busqueda.interface'
import { resolveApiSuccessMessage } from '../interfaces/api-response.interface'
import { muestraService } from '../services/muestra.service'
import { pacienteService } from '../services/paciente.service'
import { catalogoService } from '../services/catalogo.service'
import { getApiErrorDetails, isPacienteNoEncontradoError } from '../utils/apiErrorMessage'
import { notify } from '../services/notification.service'
import { calcularEdad } from '../utils/calcularEdad'
import {
  combineDateAndTimeToIso,
  localDateInputValue,
  localTimeInputValue
} from '../utils/fechaHoraToma'
import AutocompleteField from './AutocompleteField.vue'

const { t } = useI18n({ useScope: 'global' })
const router = useRouter()

interface FormState {
  documentoPaciente: string
  tipoMuestraTexto: string
  idTipoMuestra: string
  sitioTexto: string
  idSitioAnatomico: string
  fechaToma: string
  horaToma: string
}

interface FormErrors {
  documentoPaciente?: string
  paciente?: string
  idTipoMuestra?: string
  idSitioAnatomico?: string
  fechaHoraToma?: string
}

const initialForm = (): FormState => ({
  documentoPaciente: '',
  tipoMuestraTexto: '',
  idTipoMuestra: '',
  sitioTexto: '',
  idSitioAnatomico: '',
  fechaToma: '',
  horaToma: ''
})

const form = reactive<FormState>(initialForm())
const errors = reactive<FormErrors>({})
const isSubmitting = ref(false)
const isSearchingPaciente = ref(false)
const pacienteEncontrado = ref<PacienteBusqueda | null>(null)
const idPaciente = ref('')

const edadPaciente = computed(() => {
  const p = pacienteEncontrado.value
  if (!p) return null
  if (typeof p.edad === 'number' && p.edad >= 0) return p.edad
  if (p.fechaNacimiento) return calcularEdad(p.fechaNacimiento)
  return null
})

function validate(): boolean {
  Object.keys(errors).forEach((k) => {
    delete (errors as Record<string, string>)[k]
  })

  let valid = true

  if (!form.documentoPaciente.trim()) {
    errors.documentoPaciente = t('forms.required')
    valid = false
  }

  if (!idPaciente.value) {
    errors.paciente = t('muestras.validation.pacienteNoBuscado')
    valid = false
  }

  if (!form.idTipoMuestra.trim()) {
    errors.idTipoMuestra = t('muestras.validation.tipoRequerido')
    valid = false
  }

  if (!form.idSitioAnatomico.trim()) {
    errors.idSitioAnatomico = t('muestras.validation.sitioRequerido')
    valid = false
  }

  if (!form.fechaToma.trim() || !form.horaToma.trim()) {
    errors.fechaHoraToma = t('forms.required')
    valid = false
  } else if (!combineDateAndTimeToIso(form.fechaToma, form.horaToma)) {
    errors.fechaHoraToma = t('muestras.validation.fechaHoraTomaInvalida')
    valid = false
  }

  return valid
}

async function buscarPaciente() {
  delete errors.documentoPaciente
  delete errors.paciente
  pacienteEncontrado.value = null
  idPaciente.value = ''

  const doc = form.documentoPaciente.trim()
  if (!doc) {
    errors.documentoPaciente = t('forms.required')
    return
  }

  isSearchingPaciente.value = true
  try {
    const p = await pacienteService.buscarPorIdentificacion(doc)
    pacienteEncontrado.value = { ...p, muestras: p.muestras ?? [] }
    idPaciente.value = p.id
    form.documentoPaciente = p.numeroIdentificacion
    if (!form.fechaToma.trim() || !form.horaToma.trim()) {
      usarFechaHoraActual()
    }
  } catch (err: unknown) {
    if (isPacienteNoEncontradoError(err)) {
      await router.push({
        name: 'pacientes',
        query: { documento: doc, from: 'muestras' }
      })
      return
    }
    const { message, code } = getApiErrorDetails(err, t('muestras.pacienteNoEncontrado'))
    errors.paciente = message
    notify.error(message, { code })
  } finally {
    isSearchingPaciente.value = false
  }
}

function onDocumentoKeydown(e: KeyboardEvent) {
  if (e.key === 'Enter') {
    e.preventDefault()
    void buscarPaciente()
  }
}

function usarFechaHoraActual() {
  const now = new Date()
  form.fechaToma = localDateInputValue(now)
  form.horaToma = localTimeInputValue(now)
  delete errors.fechaHoraToma
}

function resetSoloMuestra() {
  form.tipoMuestraTexto = ''
  form.idTipoMuestra = ''
  form.sitioTexto = ''
  form.idSitioAnatomico = ''
  usarFechaHoraActual()
  delete errors.idTipoMuestra
  delete errors.idSitioAnatomico
  delete errors.fechaHoraToma
}

async function recargarPaciente() {
  const doc = form.documentoPaciente.trim()
  if (!doc) return
  const p = await pacienteService.buscarPorIdentificacion(doc)
  pacienteEncontrado.value = p
  idPaciente.value = p.id
}

async function handleSubmit() {
  if (!validate()) return

  isSubmitting.value = true
  try {
    const payload: RegisterMuestraRequest = {
      idPaciente: idPaciente.value,
      idTipoMuestra: form.idTipoMuestra.trim(),
      idSitioAnatomico: form.idSitioAnatomico.trim(),
      fechaHoraToma: combineDateAndTimeToIso(form.fechaToma, form.horaToma)!
    }
    const res = await muestraService.register(payload)
    notify.success(resolveApiSuccessMessage(res, t('muestras.successOtraMuestra')), { code: res.codigo })
    const correo = res.correoNotificacion
    if (correo?.mensajeUsuario) {
      if (correo.estado === 'PROGRAMADO') {
        notify.info(correo.mensajeUsuario, { title: t('muestras.correoAvisoTitulo') })
      } else {
        notify.warning(correo.mensajeUsuario, { title: t('muestras.correoAvisoTitulo') })
      }
    }
    await recargarPaciente()
    resetSoloMuestra()
  } catch (err: unknown) {
    const { message, code } = getApiErrorDetails(err, t('forms.error'))
    notify.error(message, { code })
  } finally {
    isSubmitting.value = false
  }
}

function handleReset() {
  Object.assign(form, initialForm())
  Object.keys(errors).forEach((k) => {
    delete (errors as Record<string, string>)[k]
  })
  pacienteEncontrado.value = null
  idPaciente.value = ''
}
</script>

<template>
  <form class="mf-form" novalidate @submit.prevent="handleSubmit">
    <fieldset class="mf-fieldset">
      <legend class="mf-legend">{{ t('muestras.pacienteTitle') }}</legend>

      <div class="mf-field" :class="{ 'mf-field--error': errors.documentoPaciente || errors.paciente }">
        <label class="mf-label" for="mf-documento">
          {{ t('muestras.fields.documentoPaciente') }}
          <span class="mf-required">*</span>
        </label>
        <div class="mf-doc-row">
          <input
            id="mf-documento"
            v-model="form.documentoPaciente"
            class="mf-input"
            type="text"
            maxlength="20"
            :placeholder="t('muestras.placeholders.documentoPaciente')"
            @keydown="onDocumentoKeydown"
          />
          <button
            type="button"
            class="mf-btn mf-btn--secondary mf-btn--compact"
            :disabled="isSearchingPaciente"
            @click="buscarPaciente"
          >
            <span v-if="isSearchingPaciente">{{ t('muestras.buscandoPaciente') }}</span>
            <span v-else>{{ t('muestras.buscarPaciente') }}</span>
          </button>
        </div>
        <p class="mf-hint">{{ t('muestras.hintDocumentoEnter') }}</p>
        <span v-if="errors.documentoPaciente" class="mf-error-msg" role="alert">
          {{ errors.documentoPaciente }}
        </span>
        <span v-else-if="errors.paciente" class="mf-error-msg" role="alert">{{ errors.paciente }}</span>
      </div>

      <div v-if="pacienteEncontrado" class="mf-paciente-panel" role="status">
        <div class="mf-paciente-grid">
          <div>
            <span class="mf-paciente-label">{{ t('pacientes.fields.numeroIdentificacion') }}</span>
            <span class="mf-paciente-value">{{ pacienteEncontrado.numeroIdentificacion }}</span>
          </div>
          <div>
            <span class="mf-paciente-label">{{ t('pacientes.fields.nombre') }}</span>
            <span class="mf-paciente-value">{{ pacienteEncontrado.nombre }}</span>
          </div>
          <div>
            <span class="mf-paciente-label">{{ t('pacientes.fields.apellido') }}</span>
            <span class="mf-paciente-value">{{ pacienteEncontrado.apellido }}</span>
          </div>
          <div>
            <span class="mf-paciente-label">{{ t('pacientes.fields.sexo') }}</span>
            <span class="mf-paciente-value">{{ pacienteEncontrado.sexo }}</span>
          </div>
          <div>
            <span class="mf-paciente-label">{{ t('pacientes.fields.fechaNacimiento') }}</span>
            <span class="mf-paciente-value">{{ pacienteEncontrado.fechaNacimiento }}</span>
          </div>
          <div>
            <span class="mf-paciente-label">{{ t('muestras.fields.edad') }}</span>
            <span class="mf-paciente-value">
              <template v-if="edadPaciente !== null">
                {{ t('muestras.edadAnios', { edad: edadPaciente }) }}
              </template>
              <template v-else>—</template>
            </span>
          </div>
        </div>
        <div v-if="pacienteEncontrado.observacionClinica" class="mf-paciente-obs">
          <span class="mf-paciente-label">{{ t('pacientes.fields.observacionClinica') }}</span>
          <p class="mf-paciente-value mf-paciente-value--block">
            {{ pacienteEncontrado.observacionClinica }}
          </p>
        </div>
      </div>

      <div
        v-if="pacienteEncontrado?.muestras?.length"
        class="mf-muestras-previas"
        role="region"
        :aria-label="t('muestras.muestrasRegistradasTitle')"
      >
        <p class="mf-muestras-previas__title">{{ t('muestras.muestrasRegistradasTitle') }}</p>
        <p class="mf-hint">{{ t('muestras.muestrasRegistradasHint') }}</p>
        <ul class="mf-muestras-previas__list">
          <li v-for="m in pacienteEncontrado.muestras" :key="m.id" class="mf-muestras-previas__item">
            <span class="mf-muestras-previas__num">{{ m.numeroLaboratorio }}</span>
            <span>{{ m.tipoMuestra }}</span>
            <span class="mf-muestras-previas__meta">{{ m.sitioAnatomico }} · {{ m.estado }}</span>
          </li>
        </ul>
      </div>
    </fieldset>

    <fieldset class="mf-fieldset" :disabled="!pacienteEncontrado">
      <legend class="mf-legend">{{ t('muestras.muestraTitle') }}</legend>

      <AutocompleteField
        id="mf-tipoMuestra"
        v-model="form.tipoMuestraTexto"
        v-model:selected-id="form.idTipoMuestra"
        :label="t('muestras.fields.tipoMuestra')"
        :placeholder="t('muestras.placeholders.tipoMuestra')"
        required
        :error="errors.idTipoMuestra"
        :fetch-items="catalogoService.buscarTiposMuestra"
      />

      <AutocompleteField
        id="mf-sitio"
        v-model="form.sitioTexto"
        v-model:selected-id="form.idSitioAnatomico"
        :label="t('muestras.fields.sitioAnatomico')"
        :placeholder="t('muestras.placeholders.sitioAnatomico')"
        required
        :error="errors.idSitioAnatomico"
        :fetch-items="catalogoService.buscarSitiosAnatomicos"
      />

      <div class="mf-field" :class="{ 'mf-field--error': errors.fechaHoraToma }">
        <span class="mf-label">
          {{ t('muestras.fields.fechaHoraToma') }}
          <span class="mf-required">*</span>
        </span>
        <div class="mf-datetime-row">
          <div class="mf-datetime-cell">
            <label class="mf-sublabel" for="mf-fecha-toma">{{ t('muestras.fields.fechaToma') }}</label>
            <input id="mf-fecha-toma" v-model="form.fechaToma" class="mf-input" type="date" />
          </div>
          <div class="mf-datetime-cell">
            <label class="mf-sublabel" for="mf-hora-toma">{{ t('muestras.fields.horaToma') }}</label>
            <input id="mf-hora-toma" v-model="form.horaToma" class="mf-input" type="time" />
          </div>
          <button
            type="button"
            class="mf-btn mf-btn--secondary mf-btn--compact mf-datetime-ahora"
            @click="usarFechaHoraActual"
          >
            {{ t('muestras.usarAhora') }}
          </button>
        </div>
        <p class="mf-hint">{{ t('muestras.hintFechaHora') }}</p>
        <span v-if="errors.fechaHoraToma" class="mf-error-msg" role="alert">
          {{ errors.fechaHoraToma }}
        </span>
      </div>
    </fieldset>

    <div class="mf-actions">
      <button type="submit" class="mf-btn mf-btn--primary" :disabled="isSubmitting">
        <span v-if="isSubmitting">{{ t('forms.sending') }}</span>
        <span v-else>{{ t('forms.submit') }}</span>
      </button>
      <button type="button" class="mf-btn mf-btn--secondary" :disabled="isSubmitting" @click="handleReset">
        {{ t('forms.reset') }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.mf-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.mf-fieldset:disabled {
  opacity: 0.65;
  pointer-events: none;
}

.mf-fieldset {
  border: 1.5px solid var(--color-border);
  border-radius: 8px;
  padding: 1.25rem 1.25rem 1rem;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.mf-legend {
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--color-primary);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  padding: 0 0.4rem;
}

.mf-field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.mf-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text-primary);
}

.mf-required {
  color: var(--color-danger);
}

.mf-doc-row {
  display: flex;
  gap: 0.6rem;
  align-items: stretch;
}

.mf-doc-row .mf-input {
  flex: 1;
}

.mf-datetime-row {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  align-items: flex-end;
}

.mf-datetime-cell {
  flex: 1 1 10rem;
  min-width: 0;
}

.mf-sublabel {
  display: block;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  margin-bottom: 0.35rem;
}

.mf-datetime-ahora {
  flex-shrink: 0;
  align-self: flex-end;
}

.mf-input {
  width: 100%;
  padding: 0.55rem 0.8rem;
  border: 1.5px solid var(--color-border);
  border-radius: 6px;
  font-size: 0.93rem;
  color: var(--color-text-primary);
  background: var(--color-surface);
  box-sizing: border-box;
  font-family: inherit;
}

.mf-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-focus-ring);
}

.mf-field--error .mf-input {
  border-color: var(--color-danger);
}

.mf-error-msg {
  font-size: 0.8rem;
  color: var(--color-danger);
}

.mf-hint {
  font-size: 0.8rem;
  color: var(--color-text-secondary);
  margin: 0;
}

.mf-paciente-panel {
  padding: 0.85rem 1rem;
  background: rgba(20, 184, 166, 0.06);
  border: 1px solid var(--color-border);
  border-radius: 8px;
}

.mf-paciente-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.75rem 1rem;
}

@media (max-width: 480px) {
  .mf-paciente-grid {
    grid-template-columns: 1fr;
  }

  .mf-doc-row {
    flex-direction: column;
  }
}

.mf-paciente-label {
  display: block;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-text-secondary);
  text-transform: uppercase;
  letter-spacing: 0.03em;
}

.mf-paciente-value {
  font-size: 0.95rem;
  color: var(--color-text-primary);
}

.mf-paciente-value--block {
  margin: 0.25rem 0 0;
  white-space: pre-wrap;
}

.mf-paciente-obs {
  margin-top: 0.75rem;
  padding-top: 0.75rem;
  border-top: 1px solid var(--color-border);
}

.mf-muestras-previas {
  margin-top: 1rem;
  padding: 0.85rem 1rem;
  border-radius: 8px;
  border: 1px solid var(--color-border);
  background: rgba(20, 184, 166, 0.06);
}

.mf-muestras-previas__title {
  margin: 0 0 0.35rem;
  font-weight: 700;
  font-size: 0.9rem;
  color: var(--color-text-primary);
}

.mf-muestras-previas__list {
  margin: 0.5rem 0 0;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 0.45rem;
}

.mf-muestras-previas__item {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 0.35rem 0.65rem;
  font-size: 0.88rem;
}

.mf-muestras-previas__num {
  font-family: ui-monospace, monospace;
  font-weight: 700;
  color: var(--color-primary-dark);
}

.mf-muestras-previas__meta {
  color: var(--color-text-secondary);
  font-size: 0.82rem;
}

.mf-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
  padding-top: 0.25rem;
}

.mf-btn {
  padding: 0.6rem 1.5rem;
  border-radius: 6px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  font-family: inherit;
}

.mf-btn--compact {
  padding: 0.55rem 1rem;
  white-space: nowrap;
}

.mf-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.mf-btn--primary {
  background: var(--color-primary);
  color: #ffffff;
}

.mf-btn--secondary {
  background: transparent;
  color: var(--color-primary);
  border: 1.5px solid var(--color-primary);
}
</style>
