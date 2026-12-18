<script setup lang="ts">
defineProps<{ message: string }>()
</script>

<template>
  <div class="spinner-container">
    <div class="spinner"></div>
    <span>{{ message }}</span>
  </div>
</template>

<style scoped>
.spinner-container {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 1rem;
  font-size: 0.9rem;
}

.spinner {
  width: 1.25rem;
  height: 1.25rem;
  border: 2px solid #ccc;
  border-top-color: #333;
  border-radius: 50%;
  animation: spin 0.6s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>
