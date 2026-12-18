<script setup lang="ts">
import { storeToRefs } from 'pinia'
import { useRouter } from 'vue-router'
import { useDragonsGameStore } from '@/dragons/stores/dragons-game.store'

const router = useRouter()
const store = useDragonsGameStore()
const { errorMessage, isLoading } = storeToRefs(store)

const startNewGame = async () => {
  if (await store.startNewGame()) {
    await router.push({ name: 'dragons-game' })
  }
}
</script>

<template>
  <section class="dragons-menu">
    <h1>Dragons of Mugloar</h1>
    <nav aria-label="Dragons main menu">
      <button class="menu-link" type="button" :disabled="isLoading" @click="startNewGame">
        Start new game
      </button>
      <RouterLink class="menu-link" :to="{ name: 'dragons-history' }">
        Previous games
      </RouterLink>
    </nav>
    <p v-if="isLoading" role="status">Starting game...</p>
    <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
  </section>
</template>

<style scoped>
.dragons-menu {
  display: grid;
  justify-items: start;
  gap: 1.5rem;
}

.dragons-menu nav {
  display: grid;
  gap: 0.75rem;
  justify-items: start;
}

.menu-link {
  color: var(--color-primary);
}

button.menu-link {
  padding: 0;
  border: 0;
  background: none;
  font: inherit;
  cursor: pointer;
}

.menu-link:disabled {
  cursor: wait;
}
</style>
