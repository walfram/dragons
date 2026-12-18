<script setup lang="ts">
import type { ReputationResponse } from '@/dragons/api/generated/schemas/index.zod'

defineProps<{
  reputation: ReputationResponse | null
  disabled: boolean
}>()

defineEmits<{
  investigate: []
}>()
</script>

<template>
  <section aria-labelledby="reputation-title">
    <h2 id="reputation-title">Reputation</h2>
    <button type="button" :disabled="disabled" @click="$emit('investigate')">
      Check reputation
    </button>
    <dl v-if="reputation" class="reputation-values">
      <div><dt>People</dt><dd>{{ reputation.people }}</dd></div>
      <div><dt>State</dt><dd>{{ reputation.state }}</dd></div>
      <div><dt>Underworld</dt><dd>{{ reputation.underworld }}</dd></div>
    </dl>
  </section>
</template>

<style scoped>
section > button {
  padding: 0.35rem 0.65rem;
  border: 0;
  border-radius: 0.25rem;
  background: #9aa1b4;
  color: #fff;
  font: inherit;
  font-weight: 600;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

section > button:hover:not(:disabled) {
  background: #606268;
}

section > button:focus-visible {
  outline: 3px solid #111827;
  outline-offset: 2px;
}

section > button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.reputation-values {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 0.75rem;
}

.reputation-values div {
  display: flex;
  gap: 0.35rem;
}
</style>
