<script setup lang="ts">
import { useWorkLogStore } from '@/features/work-log/work-log-store.ts'
import { storeToRefs } from 'pinia'
import type { WithFreshness } from '@/features/work-log/types.ts'

const { entries } = storeToRefs(useWorkLogStore())

const clearFresh = (workLogEntry: WithFreshness) => (workLogEntry.fresh = false)
</script>

<template>
  <h2>Work Log Entries</h2>

  <TransitionGroup tag="ul" name="list" class="work-log">
    <li
      v-for="workLogEntry in entries"
      :key="workLogEntry.title"
      :class="{ flash: workLogEntry.fresh }"
      @animationend="clearFresh(workLogEntry)"
    >
      <h3>{{ workLogEntry.title }}</h3>
      <p>{{ workLogEntry.description }}</p>
    </li>
  </TransitionGroup>
</template>

<style scoped>
h2 {
  margin-bottom: 1rem;
}

.work-log {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.work-log li {
  padding: 1rem 1.25rem;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
}

.work-log h3 {
  margin: 0 0 0.25rem;
  font-size: 1rem;
  font-weight: 600;
}

.work-log p {
  margin: 0;
  font-size: 0.875rem;
  color: #6b7280;
}

.flash {
  animation: flash 1.2s ease-out;
}

@keyframes flash {
  0% {
    background-color: #ffe066;
  }
  100% {
    background-color: transparent;
  }
}

.list-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}
.list-enter-active,
.list-move {
  transition: all 0.3s ease;
}
</style>
