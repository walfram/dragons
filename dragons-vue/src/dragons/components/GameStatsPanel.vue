<script setup lang="ts">
import type { GameStats } from '@/dragons/stores/dragons-game.store'

defineProps<{
  gameId: string
  stats: GameStats
}>()

const statLabels: { key: keyof GameStats; label: string }[] = [
  { key: 'lives', label: 'Lives' },
  { key: 'gold', label: 'Gold' },
  { key: 'level', label: 'Level' },
  { key: 'score', label: 'Score' },
  { key: 'highScore', label: 'High score' },
  { key: 'turn', label: 'Turn' },
]
</script>

<template>
  <section aria-labelledby="game-stats-title">
    <h2 id="game-stats-title">Game state</h2>
    <dl class="stats">
      <div>
        <dt>Game ID</dt>
        <dd>{{ gameId }}</dd>
      </div>
      <div v-for="stat in statLabels" :key="stat.key">
        <dt>{{ stat.label }}</dt>
        <dd>{{ stats[stat.key] }}</dd>
      </div>
    </dl>
  </section>
</template>

<style scoped>
section {
  max-width: 100%;
}

h2 {
  margin-bottom: 0.5rem;
}

.stats {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(7rem, 100%), 1fr));
  gap: 0.5rem;
  max-width: 100%;
}

.stats > div {
  min-width: 0;
  padding: 0.5rem 0.625rem;
  border-radius: 0.375rem;
  background: #f3f4f6;
}

.stats > div:first-child {
  grid-column: span 2;
  overflow-wrap: anywhere;
}

dt {
  font-size: 0.875rem;
  color: #4b5563;
}

dd {
  font-weight: 700;
}
</style>
