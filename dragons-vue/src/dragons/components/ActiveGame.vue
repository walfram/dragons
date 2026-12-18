<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { storeToRefs } from 'pinia'
import { useDragonsGameStore } from '@/dragons/stores/dragons-game.store'
import GameStatsPanel from '@/dragons/components/GameStatsPanel.vue'
import QuestBoard from '@/dragons/components/QuestBoard.vue'
import ReputationPanel from '@/dragons/components/ReputationPanel.vue'
import ShopPanel from '@/dragons/components/ShopPanel.vue'
import SpinnerWithMessage from '@/features/spinner/SpinnerWithMessage.vue'

const store = useDragonsGameStore()
const isSolvingQuest = ref(false)
const {
  gameId,
  gameState,
  messages,
  shopItems,
  reputation,
  isLoading,
  errorMessage,
  lastActionMessage,
  lastActionSuccess,
  isGameOver,
} = storeToRefs(store)

const handleSolveQuest = async (adId: string) => {
  isSolvingQuest.value = true
  try {
    await store.solveQuest(adId)
  } finally {
    isSolvingQuest.value = false
  }
}

onMounted(() => {
  if (gameId.value) {
    void store.loadGameData()
  }
})
</script>

<template>
  <section class="dragons-screen">
    <header class="game-header">
      <RouterLink :to="{ name: 'dragons-menu' }">Back to main menu</RouterLink>
      <h1>Game</h1>
    </header>

    <p v-if="errorMessage" role="alert">{{ errorMessage }}</p>
    <p v-if="!gameId" role="status">No active game. Start a new game from the main menu.</p>
    <template v-else>
      <div v-if="isLoading || lastActionMessage" class="game-notices">
        <p v-if="isLoading" role="status">Loading...</p>
        <p
          v-if="lastActionMessage"
          class="action-message"
          :class="{
            'action-message--success': lastActionSuccess === true,
            'action-message--failure': lastActionSuccess === false,
          }"
          role="status"
        >
          {{ lastActionMessage }}
        </p>
      </div>

      <div v-if="gameState" class="game-panel game-stats-panel">
        <GameStatsPanel :game-id="gameId" :stats="gameState" />
      </div>
      <div class="game-dashboard">
        <div class="game-panel">
          <QuestBoard
            :messages="messages"
            :disabled="isLoading || isGameOver"
            @solve="handleSolveQuest"
          />
        </div>
        <aside class="game-sidebar" aria-label="Game tools">
          <div class="game-panel">
            <ShopPanel :items="shopItems" :disabled="isLoading || isGameOver" @buy="store.buyItem" />
          </div>
          <div class="game-panel">
            <ReputationPanel
              :reputation="reputation"
              :disabled="isLoading || isGameOver"
              @investigate="store.investigate"
            />
          </div>
        </aside>
      </div>
    </template>
    <div v-if="isSolvingQuest" class="quest-solving-overlay" role="status" aria-live="polite">
      <SpinnerWithMessage message="Solving quest..." />
    </div>
  </section>
</template>

<style scoped>
.dragons-screen {
  position: relative;
  display: grid;
  min-width: 0;
  gap: 0.75rem;
}

.game-header {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
}

.game-header h1 {
  font-size: 1.5rem;
}

.game-notices {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.game-dashboard {
  display: grid;
  grid-template-columns: minmax(0, 2fr) minmax(15rem, 0.9fr);
  align-items: start;
  gap: 0.75rem;
  min-width: 0;
}

.game-sidebar {
  display: grid;
  gap: 1.25rem;
  min-width: 0;
}

.game-panel {
  min-width: 0;
  padding: 0;
}

.game-panel :deep(h2) {
  margin-bottom: 0.5rem;
  font-size: 1.125rem;
}

.quest-solving-overlay {
  position: absolute;
  z-index: 1;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgb(255 255 255 / 75%);
}

.action-message {
  padding: 0.5rem 0.75rem;
  border-radius: 0.25rem;
}

.action-message--success {
  color: #166534;
  background: #dcfce7;
}

.action-message--failure {
  color: #991b1b;
  background: #fee2e2;
}

a {
  color: var(--color-primary);
}

@media (max-width: 900px) {
  .game-dashboard {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
