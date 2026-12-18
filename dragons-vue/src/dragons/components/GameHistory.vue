<template>
  <section class="dragons-screen">
    <RouterLink :to="{ name: 'dragons-menu' }">Back to main menu</RouterLink>
    <h1>Previous games</h1>
    <p>Game history will be available here.</p>
  </section>
</template>

<style scoped>
.dragons-screen {
  display: grid;
  justify-items: start;
  gap: 1rem;
}

a {
  color: var(--color-primary);
}
</style>
