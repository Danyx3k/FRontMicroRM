<script setup lang="ts">
import { notificationState, dismissNotification } from '../services/notification.service'
</script>

<template>
  <div class="notify-stack" aria-live="polite" aria-relevant="additions">
    <article
      v-for="item in notificationState"
      :key="item.id"
      class="notify-card"
      :class="`notify-card--${item.severity}`"
      role="status"
    >
      <div class="notify-card__row">
        <span class="notify-card__icon" aria-hidden="true">
          <template v-if="item.severity === 'warning'">!</template>
          <template v-else-if="item.severity === 'info'">i</template>
          <template v-else-if="item.severity === 'success'">✓</template>
          <template v-else>×</template>
        </span>
        <div class="notify-card__body">
          <div class="notify-card__head">
            <strong class="notify-card__title">{{ item.title }}</strong>
            <span class="notify-card__seq">#{{ item.sequence }}</span>
          </div>
          <p v-if="item.code" class="notify-card__code">{{ item.code }}</p>
          <p class="notify-card__message">{{ item.message }}</p>
        </div>
        <button
          type="button"
          class="notify-card__close"
          :aria-label="'Cerrar alerta ' + item.sequence"
          @click="dismissNotification(item.id)"
        >
          ×
        </button>
      </div>
    </article>
  </div>
</template>

<style scoped>
.notify-stack {
  position: fixed;
  top: 4.5rem;
  right: 1rem;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  width: min(360px, calc(100vw - 2rem));
  pointer-events: none;
}

.notify-card {
  pointer-events: auto;
  border-radius: 6px;
  color: #fff;
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.18);
  animation: notify-in 0.22s ease-out;
}

@keyframes notify-in {
  from {
    opacity: 0;
    transform: translateX(12px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.notify-card__row {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 0.85rem 0.9rem;
}

.notify-card--warning {
  background: #f59e0b;
}

.notify-card--info {
  background: #2563eb;
}

.notify-card--success {
  background: #166534;
}

.notify-card--error {
  background: #dc2626;
}

.notify-card__icon {
  flex-shrink: 0;
  width: 1.35rem;
  height: 1.35rem;
  border-radius: 50%;
  border: 2px solid rgba(255, 255, 255, 0.9);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 800;
  margin-top: 0.1rem;
}

.notify-card__body {
  flex: 1;
  min-width: 0;
}

.notify-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.notify-card__title {
  font-size: 1rem;
  font-weight: 700;
}

.notify-card__seq {
  font-size: 0.8rem;
  font-weight: 700;
  opacity: 0.92;
}

.notify-card__code {
  margin: 0.2rem 0 0;
  font-size: 0.78rem;
  font-weight: 600;
  opacity: 0.95;
  letter-spacing: 0.02em;
}

.notify-card__message {
  margin: 0.25rem 0 0;
  font-size: 0.86rem;
  line-height: 1.35;
  opacity: 0.98;
}

.notify-card__close {
  flex-shrink: 0;
  border: none;
  background: transparent;
  color: #fff;
  font-size: 1.25rem;
  line-height: 1;
  cursor: pointer;
  opacity: 0.9;
  padding: 0 0.15rem;
}

.notify-card__close:hover {
  opacity: 1;
}
</style>
