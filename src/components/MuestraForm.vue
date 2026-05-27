<script setup lang="ts">
import { computed, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRouter } from 'vue-router'
import type { RegisterMuestraRequest } from '../interfaces/muestra.interface'
import type { ApiCreatedResponse } from '../interfaces/api-response.interface'
import type { PacienteBusqueda } from '../interfaces/paciente-busqueda.interface'
import { getCreatedEntityId } from '../interfaces/api-response.interface'
import { muestraService } from '../services/muestra.service'
import { pacienteService } from '../services/paciente.service'
import { catalogoService } from '../services/catalogo.service'
import { getApiErrorMessage, isPacienteNoEncontradoError } from '../utils/apiErrorMessage'
import { calcularEdad } from '../utils/calcularEdad'
import { datetimeLocalToIso } from '../utils/datetimeLocalToIso'
import AutocompleteField from './AutocompleteField.vue'

const { t } = useI18n({ useScope: 'global' })
const router = useRouter()

interface FormState {
  documentoPaciente: string
  tipoMuestraTexto: string
  idTipoMuestra: string
  sitioTexto: string
  idSitioAnatomico: string
  fechaHoraToma: string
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
  fechaHoraToma: ''
})

const form = reactive<FormState>(initialForm())
const errors = reactive<FormErrors>({})
const isSubmitting = ref(false)
const isSearchingPaciente = ref(false)
const successResponse = ref<ApiCreatedResponse | null>(null)
const errorMessage = ref<string | null>(null)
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

  if (!form.fechaHoraToma.trim()) {
    errors.fechaHoraToma = t('forms.required')
    valid = false
  } else if (!datetimeLocalToIso(form.fechaHoraToma)) {
    errors.fechaHoraToma = t('muestras.validation.fechaHoraTomaInvalida')
    valid = false
  }

  return valid
}

async function buscarPaciente() {
  errorMessage.value = null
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
    pacienteEncontrado.value = p
    idPaciente.value = p.id
    form.documentoPaciente = p.numeroIdentificacion
  } catch (err: unknown) {
    if (isPacienteNoEncontradoError(err)) {
      await router.push({
        name: 'pacientes',
        query: { documento: doc, from: 'muestras' }
      })
      return
    }
    errors.paciente = getApiErrorMessage(err, t('muestras.pacienteNoEncontrado'))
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

async function handleSubmit() {
  successResponse.value = null
  errorMessage.value = null

  if (!validate()) return

  isSubmitting.value = true
  try {
    const payload: RegisterMuestraRequest = {
      idPaciente: idPaciente.value,
      idTipoMuestra: form.idTipoMuestra.trim(),
      idSitioAnatomico: form.idSitioAnatomico.trim(),
      fechaHoraToma: new Date(form.fechaHoraToma).toISOString()
    }
    successResponse.value = await muestraService.register(payload)
  } catch (err: unknown) {
    errorMessage.value = getApiErrorMessage(err, t('forms.error'))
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
  successResponse.value = null
  errorMessage.value = null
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
        <label class="mf-label" for="mf-fechaHoraToma">
          {{ t('muestras.fields.fechaHoraToma') }}
          <span class="mf-required">*</span>
        </label>
        <input id="mf-fechaHoraToma" v-model="form.fechaHoraToma" class="mf-input" type="datetime-local" />
        <span v-if="errors.fechaHoraToma" class="mf-error-msg" role="alert">
          {{ errors.fechaHoraToma }}
        </span>
      </div>
    </fieldset>

    <div v-if="successResponse" class="mf-alert mf-alert--success" role="status">
      <span class="mf-alert__icon">&#10003;</span>
      <span>{{ t('forms.success') }} <strong>{{ getCreatedEntityId(successResponse) }}</strong></span>
    </div>

    <div v-if="errorMessage" class="mf-alert mf-alert--error" role="alert">
      <span class="mf-alert__icon">&#9888;</span>
      <span>{{ errorMessage }}</span>
    </div>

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

.mf-alert {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.85rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  line-height: 1.5;
}

.mf-alert--success {
  background: #ecfdf5;
  border: 1px solid #6ee7b7;
  color: #065f46;
}

.mf-alert--error {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
}

.mf-alert__icon {
  font-size: 1rem;
  flex-shrink: 0;
  margin-top: 0.1rem;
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
