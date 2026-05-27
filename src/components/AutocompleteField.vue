<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue'
import type { CatalogoItem } from '../interfaces/catalogo.interface'

const props = withDefaults(
  defineProps<{
    id: string
    label: string
    modelValue: string
    selectedId: string
    placeholder?: string
    required?: boolean
    error?: string
    fetchItems: (query: string) => Promise<CatalogoItem[]>
  }>(),
  { placeholder: '', required: false, error: '' }
)

const emit = defineEmits<{
  'update:modelValue': [value: string]
  'update:selectedId': [id: string]
}>()

const open = ref(false)
const loading = ref(false)
const items = ref<CatalogoItem[]>([])
let debounceTimer: ReturnType<typeof setTimeout> | null = null

function scheduleSearch(query: string) {
  if (debounceTimer) clearTimeout(debounceTimer)
  debounceTimer = setTimeout(() => void loadItems(query), 300)
}

async function loadItems(query: string) {
  loading.value = true
  try {
    items.value = await props.fetchItems(query)
    open.value = items.value.length > 0
  } catch {
    items.value = []
    open.value = false
  } finally {
    loading.value = false
  }
}

function onInput(e: Event) {
  const value = (e.target as HTMLInputElement).value
  emit('update:modelValue', value)
  emit('update:selectedId', '')
  scheduleSearch(value)
}

function selectItem(item: CatalogoItem) {
  emit('update:modelValue', item.nombre)
  emit('update:selectedId', item.id)
  open.value = false
}

function onFocus() {
  if (!props.modelValue.trim()) {
    void loadItems('')
  } else {
    scheduleSearch(props.modelValue)
  }
}

function onBlur() {
  setTimeout(() => {
    open.value = false
  }, 150)
}

watch(
  () => props.modelValue,
  (val) => {
    if (!val.trim()) {
      emit('update:selectedId', '')
      items.value = []
      open.value = false
    }
  }
)

onBeforeUnmount(() => {
  if (debounceTimer) clearTimeout(debounceTimer)
})
</script>

<template>
  <div class="ac-field" :class="{ 'ac-field--error': error }">
    <label class="ac-label" :for="id">
      {{ label }}
      <span v-if="required" class="ac-required">*</span>
    </label>
    <div class="ac-wrap">
      <input
        :id="id"
        class="ac-input"
        type="text"
        autocomplete="off"
        :value="modelValue"
        :placeholder="placeholder"
        @input="onInput"
        @focus="onFocus"
        @blur="onBlur"
      />
      <ul v-if="open" class="ac-list" role="listbox">
        <li v-if="loading" class="ac-list__hint">{{ $t('muestras.buscando') }}</li>
        <li
          v-for="item in items"
          :key="item.id"
          class="ac-list__item"
          role="option"
          @mousedown.prevent="selectItem(item)"
        >
          <span class="ac-list__name">{{ item.nombre }}</span>
          <span v-if="item.codigo" class="ac-list__code">{{ item.codigo }}</span>
        </li>
        <li v-if="!loading && items.length === 0" class="ac-list__hint">
          {{ $t('muestras.sinResultados') }}
        </li>
      </ul>
    </div>
    <span v-if="error" class="ac-error" role="alert">{{ error }}</span>
  </div>
</template>

<style scoped>
.ac-field {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}

.ac-label {
  font-size: 0.875rem;
  font-weight: 600;
  color: var(--color-text-primary);
}

.ac-required {
  color: var(--color-danger);
}

.ac-wrap {
  position: relative;
}

.ac-input {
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

.ac-input:focus {
  outline: none;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-focus-ring);
}

.ac-field--error .ac-input {
  border-color: var(--color-danger);
}

.ac-list {
  position: absolute;
  z-index: 20;
  top: 100%;
  left: 0;
  right: 0;
  margin: 0.25rem 0 0;
  padding: 0.25rem 0;
  list-style: none;
  background: var(--color-surface);
  border: 1.5px solid var(--color-border);
  border-radius: 6px;
  max-height: 220px;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.ac-list__item {
  padding: 0.45rem 0.8rem;
  cursor: pointer;
  display: flex;
  justify-content: space-between;
  gap: 0.5rem;
  font-size: 0.9rem;
}

.ac-list__item:hover {
  background: rgba(20, 184, 166, 0.1);
}

.ac-list__code {
  font-size: 0.8rem;
  color: var(--color-text-secondary);
  flex-shrink: 0;
}

.ac-list__hint {
  padding: 0.45rem 0.8rem;
  font-size: 0.85rem;
  color: var(--color-text-secondary);
}

.ac-error {
  font-size: 0.8rem;
  color: var(--color-danger);
}
</style>
