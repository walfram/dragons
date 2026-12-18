<script setup lang="ts">
import type { Message } from '@/dragons/api/generated/schemas/index.zod'

defineProps<{
  messages: Message[]
  disabled: boolean
}>()

const emit = defineEmits<{
  solve: [adId: string]
}>()
</script>

<template>
  <section class="quest-board" aria-labelledby="quests-title">
    <h2 id="quests-title">Messages / quests</h2>
    <p v-if="messages.length === 0">No quests available.</p>
    <ul v-else class="quest-list">
      <li v-for="quest in messages" :key="quest.adId" class="quest">
        <p>{{ quest.message }}</p>
        <div class="quest-details">
          <span>
            <span aria-hidden="true">💰</span>
            <span class="sr-only">Reward: </span>{{ quest.reward }}
          </span>
          <span>
            <span aria-hidden="true">⏳</span>
            <span class="sr-only">Expires in </span>{{ quest.expiresIn }}
          </span>
          <span>
            <span aria-hidden="true">🎲</span>
            <span class="sr-only">Probability: </span>{{ quest.probability }}
          </span>
        </div>
        <button type="button" :disabled="disabled" @click="emit('solve', quest.adId)">
          Try quest
        </button>
      </li>
    </ul>
  </section>
</template>

<style scoped>
.quest-board {
  justify-self: stretch;
  min-width: 0;
  width: 100%;
}

.quest-list {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(13rem, 100%), 1fr));
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.quest {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.375rem;
  padding: 0.625rem;
  border-radius: 0.375rem;
  background: #f8fafc;
  transition:
    background-color 0.15s ease,
    box-shadow 0.15s ease;
}

.quest:hover,
.quest:focus-within {
  background: #fff;
  box-shadow: 0 0 0 2px rgb(59 130 246 / 15%);
}

.quest > p {
  margin: 0;
}

.quest > button {
  margin-top: auto;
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

.quest > button:hover:not(:disabled) {
  background: #606268;
}

.quest > button:focus-visible {
  outline: 3px solid #111827;
  outline-offset: 2px;
}

.quest > button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

.quest-details {
  display: flex;
  flex-wrap: wrap;
  gap: 0.375rem;
  max-width: 100%;
}

.quest-details > span {
  flex: 0 1 auto;
  min-width: 0;
  padding: 0.15rem 0.35rem;
  border-radius: 999px;
  background: #f3f4f6;
  color: #374151;
  font-size: 0.875rem;
  overflow-wrap: anywhere;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
</style>
