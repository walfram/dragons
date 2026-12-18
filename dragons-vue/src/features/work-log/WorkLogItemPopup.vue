<script setup lang="ts">
import { Dialog, DialogDescription, DialogPanel, DialogTitle } from '@headlessui/vue'
import { useWorkLogStore } from '@/features/work-log/work-log-store.ts'

const isOpen = defineModel<boolean>({ default: false })

const { addWorkLogEntry } = useWorkLogStore()

function addWorkLogItem() {
  console.log('Add work log item')
  addWorkLogEntry()
  isOpen.value = false
}

function cancel() {
  console.log('Cancel work log item')
  isOpen.value = false
}

function onClose() {
  isOpen.value = false
}
</script>

<template>
  <Dialog :open="isOpen" @close="onClose" class="popup">
    <DialogPanel class="popup-panel">
      <DialogTitle>Create</DialogTitle>
      <DialogDescription>Enter your work log details</DialogDescription>

      <p>Create new work log item...</p>

      <button @click="addWorkLogItem">Add</button>
      <button @click="cancel">Cancel</button>
    </DialogPanel>
  </Dialog>
</template>

<style>
/* full-screen overlay + centering + dimmed backdrop */
.popup {
  position: fixed;
  inset: 0;
  z-index: 2000; /* above the FAB (1000) */
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: rgba(0, 0, 0, 0.4);
}

.popup-panel {
  width: 100%;
  max-width: 420px;
  padding: 24px;
  border-radius: 8px;
  background: #fff;
  color: #111;
}
</style>
