<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import type { RegisterPacienteRequest } from '../interfaces/paciente.interface'
import type { CatalogoItem } from '../interfaces/catalogo.interface'
import type { ApiCreatedResponse } from '../interfaces/api-response.interface'
import { getCreatedEntityId } from '../interfaces/api-response.interface'
import { getApiErrorMessage } from '../utils/apiErrorMessage'
import { pacienteService } from '../services/paciente.service'
import { catalogoService } from '../services/catalogo.service'
import { calcularEdad, hoyIsoLocal } from '../utils/calcularEdad'

const { t } = useI18n({ useScope: 'global' })
const route = useRoute()
const avisoDesdeMuestras = ref(false)

interface FormState {
  numeroIdentificacion: string
  codigoTipoDocumento: string
  nombre: string
  apellido: string
  fechaNacimiento: string
  sexo: string
  codigoEps: string
  celular: string
  correo: string
  observacionClinica: string
}

interface FormErrors {
  numeroIdentificacion?: string
  codigoTipoDocumento?: string
  nombre?: string
  apellido?: string
  fechaNacimiento?: string
  sexo?: string
  codigoEps?: string
  observacionClinica?: string
}

const tiposDocumento = ref<CatalogoItem[]>([])
const sexos = ref<CatalogoItem[]>([])
const epsList = ref<CatalogoItem[]>([])
const catalogosError = ref<string | null>(null)

const initialForm = (): FormState => ({
  numeroIdentificacion: '',
  codigoTipoDocumento: 'CC',
  nombre: '',
  apellido: '',
  fechaNacimiento: '',
  sexo: '',
  codigoEps: '',
  celular: '',
  correo: '',
  observacionClinica: ''
})

const form = reactive<FormState>(initialForm())
const errors = reactive<FormErrors>({})
const isSubmitting = ref(false)
const successResponse = ref<ApiCreatedResponse | null>(null)
const errorMessage = ref<string | null>(null)

function validate(): boolean {
  Object.keys(errors).forEach((k) => {
    delete (errors as Record<string, string>)[k]
  })

  let valid = true

  if (!form.numeroIdentificacion.trim()) {
    errors.numeroIdentificacion = t('pacientes.validation.identificacionRequired')
    valid = false
  }

  if (!form.nombre.trim()) {
    errors.nombre = t('pacientes.validation.nombreRequired')
    valid = false
  }

  if (!form.apellido.trim()) {
    errors.apellido = t('pacientes.validation.apellidoRequired')
    valid = false
  }

  if (!form.fechaNacimiento.trim()) {
    errors.fechaNacimiento = t('pacientes.validation.fechaNacimientoRequired')
    valid = false
  } else {
    const edad = calcularEdad(form.fechaNacimiento)
    if (edad === null || edad < 0 || edad > 150) {
      errors.fechaNacimiento = t('pacientes.validation.fechaNacimientoInvalida')
      valid = false
    }
  }

  if (!form.sexo) {
    errors.sexo = t('pacientes.validation.sexoRequired')
    valid = false
  }

  if (!form.codigoEps) {
    errors.codigoEps = t('pacientes.validation.epsRequired')
    valid = false
  }

  if (form.observacionClinica.length > 8000) {
    errors.observacionClinica = t('pacientes.validation.observacionesMax')
    valid = false
  }

  return valid
}

async function handleSubmit() {
  successResponse.value = null
  errorMessage.value = null

  if (!validate()) return

  isSubmitting.value = true
  try {
    const payload: RegisterPacienteRequest = {
      numeroIdentificacion: form.numeroIdentificacion.trim(),
      nombre: form.nombre.trim(),
      apellido: form.apellido.trim(),
      fechaNacimiento: form.fechaNacimiento.trim(),
      codigoTipoDocumento: form.codigoTipoDocumento,
      sexo: form.sexo,
      codigoEps: form.codigoEps
    }
    if (form.celular.trim()) payload.celular = form.celular.trim()
    if (form.correo.trim()) payload.correo = form.correo.trim()
    if (form.observacionClinica.trim()) payload.observacionClinica = form.observacionClinica.trim()

    successResponse.value = await pacienteService.register(payload)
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
  successResponse.value = null
  errorMessage.value = null
}

const fechaMaxima = hoyIsoLocal()
const edadCalculada = computed(() => calcularEdad(form.fechaNacimiento))

onMounted(async () => {
  const docQuery = route.query.documento
  if (typeof docQuery === 'string' && docQuery.trim()) {
    form.numeroIdentificacion = docQuery.trim()
  }
  avisoDesdeMuestras.value = route.query.from === 'muestras'

  catalogosError.value = null
  try {
    const [tipos, sx, eps] = await Promise.all([
      catalogoService.listarTiposDocumento(),
      catalogoService.listarSexos(),
      catalogoService.listarEps()
    ])
    tiposDocumento.value = tipos
    sexos.value = sx
    epsList.value = eps
    if (!form.sexo && sx.length > 0) form.sexo = sx[0].nombre
    if (!form.codigoEps && eps.length > 0) form.codigoEps = eps[0].codigo ?? ''
  } catch (err: unknown) {
    catalogosError.value = getApiErrorMessage(err, t('pacientes.errorCatalogos'))
  }
})
</script>

<template>
  <form class="pf-form" novalidate @submit.prevent="handleSubmit">
    <p v-if="avisoDesdeMuestras" class="pf-info-banner" role="status">
      {{ t('pacientes.avisoDesdeMuestras') }}
    </p>
    <p v-if="catalogosError" class="pf-catalog-error" role="alert">{{ catalogosError }}</p>

    <div class="pf-field" :class="{ 'pf-field--error': errors.numeroIdentificacion }">
      <label class="pf-label" for="pf-numeroIdentificacion">
        {{ t('pacientes.fields.numeroIdentificacion') }}
        <span class="pf-required">*</span>
      </label>
      <input
        id="pf-numeroIdentificacion"
        v-model="form.numeroIdentificacion"
        class="pf-input"
        type="text"
        maxlength="20"
        :placeholder="t('pacientes.placeholders.numeroIdentificacion')"
      />
      <span v-if="errors.numeroIdentificacion" class="pf-error-msg" role="alert">
        {{ errors.numeroIdentificacion }}
      </span>
    </div>

    <div class="pf-row">
      <div class="pf-field" :class="{ 'pf-field--error': errors.codigoTipoDocumento }">
        <label class="pf-label" for="pf-tipoDoc">{{ t('pacientes.fields.tipoDocumento') }}</label>
        <select id="pf-tipoDoc" v-model="form.codigoTipoDocumento" class="pf-input pf-select">
          <option v-for="item in tiposDocumento" :key="item.id" :value="item.codigo ?? ''">
            {{ item.nombre }}
          </option>
        </select>
      </div>

      <div class="pf-field" :class="{ 'pf-field--error': errors.fechaNacimiento }">
        <label class="pf-label" for="pf-fechaNacimiento">
          {{ t('pacientes.fields.fechaNacimiento') }}
          <span class="pf-required">*</span>
        </label>
        <input
          id="pf-fechaNacimiento"
          v-model="form.fechaNacimiento"
          class="pf-input"
          type="date"
          :max="fechaMaxima"
        />
        <p v-if="edadCalculada !== null && !errors.fechaNacimiento" class="pf-hint">
          {{ t('pacientes.edadCalculada', { edad: edadCalculada }) }}
        </p>
        <span v-if="errors.fechaNacimiento" class="pf-error-msg" role="alert">
          {{ errors.fechaNacimiento }}
        </span>
      </div>
    </div>

    <div class="pf-row">
      <div class="pf-field" :class="{ 'pf-field--error': errors.nombre }">
        <label class="pf-label" for="pf-nombre">
          {{ t('pacientes.fields.nombre') }}
          <span class="pf-required">*</span>
        </label>
        <input id="pf-nombre" v-model="form.nombre" class="pf-input" type="text" maxlength="100" />
        <span v-if="errors.nombre" class="pf-error-msg" role="alert">{{ errors.nombre }}</span>
      </div>

      <div class="pf-field" :class="{ 'pf-field--error': errors.apellido }">
        <label class="pf-label" for="pf-apellido">
          {{ t('pacientes.fields.apellido') }}
          <span class="pf-required">*</span>
        </label>
        <input id="pf-apellido" v-model="form.apellido" class="pf-input" type="text" maxlength="100" />
        <span v-if="errors.apellido" class="pf-error-msg" role="alert">{{ errors.apellido }}</span>
      </div>
    </div>

    <div class="pf-row">
      <div class="pf-field" :class="{ 'pf-field--error': errors.sexo }">
        <label class="pf-label" for="pf-sexo">
          {{ t('pacientes.fields.sexo') }}
          <span class="pf-required">*</span>
        </label>
        <select id="pf-sexo" v-model="form.sexo" class="pf-input pf-select">
          <option value="" disabled>{{ t('pacientes.placeholders.sexo') }}</option>
          <option v-for="item in sexos" :key="item.id" :value="item.nombre">{{ item.nombre }}</option>
        </select>
        <span v-if="errors.sexo" class="pf-error-msg" role="alert">{{ errors.sexo }}</span>
      </div>

      <div class="pf-field" :class="{ 'pf-field--error': errors.codigoEps }">
        <label class="pf-label" for="pf-eps">
          {{ t('pacientes.fields.eps') }}
          <span class="pf-required">*</span>
        </label>
        <select id="pf-eps" v-model="form.codigoEps" class="pf-input pf-select">
          <option value="" disabled>{{ t('pacientes.placeholders.eps') }}</option>
          <option v-for="item in epsList" :key="item.id" :value="item.codigo ?? ''">
            {{ item.nombre }}
          </option>
        </select>
        <span v-if="errors.codigoEps" class="pf-error-msg" role="alert">{{ errors.codigoEps }}</span>
      </div>
    </div>

    <div class="pf-row">
      <div class="pf-field">
        <label class="pf-label" for="pf-celular">{{ t('pacientes.fields.celular') }}</label>
        <input id="pf-celular" v-model="form.celular" class="pf-input" type="tel" maxlength="15" />
      </div>

      <div class="pf-field">
        <label class="pf-label" for="pf-correo">{{ t('pacientes.fields.correo') }}</label>
        <input id="pf-correo" v-model="form.correo" class="pf-input" type="email" maxlength="100" />
      </div>
    </div>

    <div class="pf-field" :class="{ 'pf-field--error': errors.observacionClinica }">
      <label class="pf-label" for="pf-observacion">
        {{ t('pacientes.fields.observacionClinica') }}
      </label>
      <textarea
        id="pf-observacion"
        v-model="form.observacionClinica"
        class="pf-input pf-textarea"
        maxlength="8000"
        rows="4"
        :placeholder="t('pacientes.placeholders.observacionClinica')"
      />
      <span v-if="errors.observacionClinica" class="pf-error-msg" role="alert">
        {{ errors.observacionClinica }}
      </span>
    </div>

    <div v-if="successResponse" class="pf-alert pf-alert--success" role="status">
      <span class="pf-alert__icon">&#10003;</span>
      <span>{{ t('forms.success') }} <strong>{{ getCreatedEntityId(successResponse) }}</strong></span>
    </div>

    <div v-if="errorMessage" class="pf-alert pf-alert--error" role="alert">
      <span class="pf-alert__icon">&#9888;</span>
      <span>{{ errorMessage }}</span>
    </div>

    <div class="pf-actions">
      <button type="submit" class="pf-btn pf-btn--primary" :disabled="isSubmitting">
        <span v-if="isSubmitting">{{ t('forms.sending') }}</span>
        <span v-else>{{ t('forms.submit') }}</span>
      </button>
      <button type="button" class="pf-btn pf-btn--secondary" :disabled="isSubmitting" @click="handleReset">
        {{ t('forms.reset') }}
      </button>
    </div>
  </form>
</template>

<style scoped>
.pf-form {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

.pf-info-banner {
  margin: 0;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
  background: rgba(20, 184, 166, 0.1);
  border: 1px solid var(--color-border);
  color: var(--color-text-primary);
}

.pf-catalog-error {
  color: var(--color-danger);
  font-size: 0.9rem;
  margin: 0;
}

.pf-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.25rem;
}

@media (max-width: 600px) {
  .pf-row {
    grid-template-columns: 1fr;
  }
}

.pf-field {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}

.pf-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text-primary);
}

.pf-required {
  color: var(--color-danger);
}

.pf-input {
  width: 100%;
  padding: 0.55rem 0.8rem;
  border: 1.5px solid var(--color-border);
  border-radius: 6px;
  font-size: 0.95rem;
  color: var(--color-text-primary);
  background: var(--color-surface);
  box-sizing: border-box;
  font-family: inherit;
}

.pf-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-focus-ring);
}

.pf-select {
  appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23666' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 0.75rem center;
  padding-right: 2.2rem;
  cursor: pointer;
}

.pf-textarea {
  resize: vertical;
  min-height: 96px;
}

.pf-field--error .pf-input {
  border-color: var(--color-danger);
}

.pf-error-msg {
  font-size: 0.8rem;
  color: var(--color-danger);
}

.pf-hint {
  font-size: 0.8rem;
  color: var(--color-text-secondary);
  margin: 0;
}

.pf-alert {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.85rem 1rem;
  border-radius: 8px;
  font-size: 0.9rem;
}

.pf-alert--success {
  background: #ecfdf5;
  border: 1px solid #6ee7b7;
  color: #065f46;
}

.pf-alert--error {
  background: #fef2f2;
  border: 1px solid #fca5a5;
  color: #991b1b;
}

.pf-actions {
  display: flex;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.pf-btn {
  padding: 0.6rem 1.5rem;
  border-radius: 6px;
  font-size: 0.95rem;
  font-weight: 600;
  cursor: pointer;
  border: none;
  font-family: inherit;
}

.pf-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.pf-btn--primary {
  background: var(--color-primary);
  color: #fff;
}

.pf-btn--secondary {
  background: transparent;
  color: var(--color-primary);
  border: 1.5px solid var(--color-primary);
}
</style>
