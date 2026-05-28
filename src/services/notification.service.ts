import { readonly, ref } from 'vue'

export type NotificationSeverity = 'success' | 'error' | 'warning' | 'info'

export interface AppNotification {
  id: string
  /** Número visible en la pila lateral (#1, #2, …). */
  sequence: number
  severity: NotificationSeverity
  /** Código de negocio (p. ej. MRM-3001). */
  code?: string
  title: string
  message: string
}

const items = ref<AppNotification[]>([])
let sequenceCounter = 0
const AUTO_DISMISS_MS = 9000

function pushNotification(
  severity: NotificationSeverity,
  message: string,
  options?: { code?: string; title?: string }
): string {
  sequenceCounter += 1
  const id = crypto.randomUUID()
  const entry: AppNotification = {
    id,
    sequence: sequenceCounter,
    severity,
    code: options?.code,
    title: options?.title ?? defaultTitle(severity),
    message
  }
  items.value = [...items.value, entry]
  window.setTimeout(() => dismissNotification(id), AUTO_DISMISS_MS)
  return id
}

function defaultTitle(severity: NotificationSeverity): string {
  switch (severity) {
    case 'success':
      return 'Éxito'
    case 'error':
      return 'Error'
    case 'warning':
      return 'Advertencia'
    case 'info':
      return 'Información'
  }
}

export function dismissNotification(id: string): void {
  items.value = items.value.filter((n) => n.id !== id)
}

export function clearNotifications(): void {
  items.value = []
}

export const notificationState = readonly(items)

export const notify = {
  success(message: string, options?: { code?: string; title?: string }) {
    return pushNotification('success', message, options)
  },
  error(message: string, options?: { code?: string; title?: string }) {
    return pushNotification('error', message, options)
  },
  warning(message: string, options?: { code?: string; title?: string }) {
    return pushNotification('warning', message, options)
  },
  info(message: string, options?: { code?: string; title?: string }) {
    return pushNotification('info', message, options)
  }
}
