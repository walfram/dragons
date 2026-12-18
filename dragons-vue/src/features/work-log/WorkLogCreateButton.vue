<script setup lang="ts">
defineProps({
  position: {
    type: String,
    default: 'bottom',
    validator: (v: string) => ['top', 'bottom'].includes(v),
  },
  ariaLabel: {
    type: String,
    default: 'Add',
  },
})

defineEmits(['click'])
</script>

<template>
  <button
    class="fab"
    :class="[`fab--${position}`]"
    :aria-label="ariaLabel"
    type="button"
    @click="$emit('click', $event)"
  >
    <slot>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        stroke-width="2.5"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
      >
        <line x1="12" y1="5" x2="12" y2="19" />
        <line x1="5" y1="12" x2="19" y2="12" />
      </svg>
    </slot>
  </button>
</template>

<style scoped>
.fab {
  position: fixed;
  right: 24px;
  z-index: 1000;

  width: 56px;
  height: 56px;
  border: none;
  border-radius: 50%;

  display: flex;
  align-items: center;
  justify-content: center;

  background-color: #1976d2;
  color: #fff;
  cursor: pointer;

  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.25);
  transition:
    transform 0.15s ease,
    box-shadow 0.15s ease,
    background-color 0.15s ease;
}

.fab:hover {
  background-color: #1565c0;
  box-shadow: 0 6px 14px rgba(0, 0, 0, 0.3);
}

.fab:active {
  transform: scale(0.95);
}

.fab:focus-visible {
  outline: 3px solid #90caf9;
  outline-offset: 2px;
}

.fab--bottom {
  bottom: 24px;
}

.fab--top {
  top: 24px;
}
</style>
