<script setup lang="ts">
import { computed, nextTick, onMounted, reactive, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { useRoute } from 'vue-router'
import type { RegisterPacienteRequest } from '../interfaces/paciente.interface'
import type { CatalogoItem } from '../interfaces/catalogo.interface'
import type { ApiCreatedResponse } from '../interfaces/api-response.interface'
import { resolveApiSuccessMessage } from '../interfaces/api-response.interface'
import { getApiErrorDetails } from '../utils/apiErrorMessage'
import { applyPacienteRegisterApiErrorToForm } from '../utils/pacienteRegisterApiErrors'
import { notify } from '../services/notification.service'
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
  correo?: string
  observacionClinica?: string
}

const MAX_NOMBRE_APELLIDO = 20
const MAX_OBSERVACION = 100

/** Correo opcional: usuario@dominio.com o .co (alfanumérico y signos habituales en local y dominio). */
function isCorreoPacienteValido(correo: string): boolean {
  const t = correo.trim()
  if (!t) return true
  return /^[A-Za-z0-9](?:[A-Za-z0-9._-]*[A-Za-z0-9])?@[A-Za-z0-9](?:[A-Za-z0-9.-]*[A-Za-z0-9])?\.(?:com|co)$/i.test(t)
}

const tiposDocumento = ref<CatalogoItem[]>([])
const sexos = ref<CatalogoItem[]>([])
const epsList = ref<CatalogoItem[]>([])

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

async function scrollToFirstFieldError() {
  await nextTick()
  document.querySelector('.pf-form .pf-field--error')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
}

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
  } else if (form.nombre.trim().length > MAX_NOMBRE_APELLIDO) {
    errors.nombre = t('pacientes.validation.nombreMax')
    valid = false
  }

  if (!form.apellido.trim()) {
    errors.apellido = t('pacientes.validation.apellidoRequired')
    valid = false
  } else if (form.apellido.trim().length > MAX_NOMBRE_APELLIDO) {
    errors.apellido = t('pacientes.validation.apellidoMax')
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

  if (form.correo.trim() && !isCorreoPacienteValido(form.correo)) {
    errors.correo = t('pacientes.validation.correoFormato')
    valid = false
  }

  if (form.observacionClinica.length > MAX_OBSERVACION) {
    errors.observacionClinica = t('pacientes.validation.observacionesMax')
    valid = false
  }

  return valid
}

async function handleSubmit() {
  if (!validate()) {
    void scrollToFirstFieldError()
    return
  }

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

    const res = await pacienteService.register(payload)
    notify.success(resolveApiSuccessMessage(res, t('forms.success')), { code: res.codigo })
  } catch (err: unknown) {
    applyPacienteRegisterApiErrorToForm(errors, err, t('forms.error'))
    void scrollToFirstFieldError()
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
}

const fechaMaxima = hoyIsoLocal()
const edadCalculada = computed(() => calcularEdad(form.fechaNacimiento))

onMounted(async () => {
  const docQuery = route.query.documento
  if (typeof docQuery === 'string' && docQuery.trim()) {
    form.numeroIdentificacion = docQuery.trim()
  }
  avisoDesdeMuestras.value = route.query.from === 'muestras'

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
    const { message, code } = getApiErrorDetails(err, t('pacientes.errorCatalogos'))
    notify.error(message, { code })
  }

  if (avisoDesdeMuestras.value) {
    notify.info(t('pacientes.avisoDesdeMuestras'))
  }
})
</script>

<template>
  <form class="pf-form" novalidate @submit.prevent="handleSubmit">
    <p v-if="avisoDesdeMuestras" class="pf-info-banner" role="status">
      {{ t('pacientes.avisoDesdeMuestras') }}
    </p>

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
        <input id="pf-nombre" v-model="form.nombre" class="pf-input" type="text" maxlength="20" />
        <span v-if="errors.nombre" class="pf-error-msg" role="alert">{{ errors.nombre }}</span>
      </div>

      <div class="pf-field" :class="{ 'pf-field--error': errors.apellido }">
        <label class="pf-label" for="pf-apellido">
          {{ t('pacientes.fields.apellido') }}
          <span class="pf-required">*</span>
        </label>
        <input id="pf-apellido" v-model="form.apellido" class="pf-input" type="text" maxlength="20" />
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

      <div class="pf-field" :class="{ 'pf-field--error': errors.correo }">
        <label class="pf-label" for="pf-correo">{{ t('pacientes.fields.correo') }}</label>
        <input id="pf-correo" v-model="form.correo" class="pf-input" type="text" maxlength="100" autocomplete="email" />
        <span v-if="errors.correo" class="pf-error-msg" role="alert">{{ errors.correo }}</span>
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
        maxlength="100"
        rows="4"
        :placeholder="t('pacientes.placeholders.observacionClinica')"
      />
      <span v-if="errors.observacionClinica" class="pf-error-msg" role="alert">
        {{ errors.observacionClinica }}
      </span>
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
