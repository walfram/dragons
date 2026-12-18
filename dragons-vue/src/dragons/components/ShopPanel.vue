<script setup lang="ts">
import { ref } from 'vue'
import { Dialog, DialogDescription, DialogPanel, DialogTitle } from '@headlessui/vue'
import type { ShopItem } from '@/dragons/api/generated/schemas/index.zod'

defineProps<{
  items: ShopItem[]
  disabled: boolean
}>()

const emit = defineEmits<{
  buy: [itemId: string]
}>()

const pendingItem = ref<ShopItem | null>(null)

const confirmPurchase = () => {
  if (!pendingItem.value) {
    return
  }

  const itemId = pendingItem.value.id
  pendingItem.value = null
  emit('buy', itemId)
}

const cancelPurchase = () => {
  pendingItem.value = null
}
</script>

<template>
  <section class="shop-panel" aria-labelledby="shop-title">
    <h2 id="shop-title">Shop</h2>
    <p v-if="items.length === 0">No shop items available.</p>
    <ul v-else class="shop-list">
      <li v-for="item in items" :key="item.id">
        <span class="shop-item-name">{{ item.name }}</span>
        <div class="shop-item-footer">
          <span class="shop-item-cost">
            {{ item.cost }} <span aria-hidden="true">💰</span>
            <span class="sr-only"> gold</span>
          </span>
          <button
            type="button"
            :aria-label="`Buy ${item.name}`"
            :disabled="disabled"
            @click="pendingItem = item"
          >
            <span aria-hidden="true">🛒</span>
          </button>
        </div>
      </li>
    </ul>

    <Dialog
      :open="pendingItem !== null"
      class="purchase-confirmation"
      @close="cancelPurchase"
    >
      <DialogPanel class="purchase-dialog-panel">
        <DialogTitle>Confirm purchase</DialogTitle>
        <DialogDescription v-if="pendingItem">
          Buy {{ pendingItem.name }} for {{ pendingItem.cost }} gold?
        </DialogDescription>
        <div class="purchase-dialog-actions">
          <button type="button" class="purchase-dialog-cancel" @click="cancelPurchase">
            Cancel
          </button>
          <button type="button" :disabled="disabled" @click="confirmPurchase">Confirm</button>
        </div>
      </DialogPanel>
    </Dialog>
  </section>
</template>

<style scoped>
.shop-panel {
  justify-self: stretch;
  min-width: 0;
  width: 100%;
}

.shop-list {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.5rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.shop-list li {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: stretch;
  min-width: 0;
  gap: 0.5rem;
  padding: 0.625rem;
  border-radius: 0.375rem;
  background: #eceff3;
}

.shop-item-name {
  min-width: 0;
  overflow-wrap: anywhere;
}

.shop-item-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 0.375rem;
}

.shop-item-cost {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
}

.shop-list button {
  flex: 0 0 auto;
}

.shop-list li:hover {
  background: #f3f4f6;
}

.shop-list button {
  padding: 0.3rem;
  border: 0;
  border-radius: 0.25rem;
  background: transparent;
  cursor: pointer;
}

.shop-list button:hover:not(:disabled) {
  background: #e5e7eb;
}

.shop-list button:focus-visible {
  outline: 2px solid #111827;
  outline-offset: 2px;
}

.shop-list button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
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

@media (max-width: 650px) {
  .shop-list {
    grid-template-columns: minmax(0, 1fr);
  }
}

</style>

<style>
.purchase-confirmation {
  position: fixed;
  inset: 0;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
  background: rgb(0 0 0 / 40%);
}

.purchase-dialog-panel {
  width: 100%;
  max-width: 28rem;
  padding: 1.5rem;
  border-radius: 0.5rem;
  background: #fff;
  color: #111827;
  box-shadow: 0 10px 25px rgb(0 0 0 / 20%);
}

.purchase-dialog-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
  margin-top: 1.5rem;
}

.purchase-dialog-actions button {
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

.purchase-dialog-actions button.purchase-dialog-cancel {
  border: 1px solid #d1d5db;
  background: #fff;
  color: #374151;
}

.purchase-dialog-actions button.purchase-dialog-cancel:hover:not(:disabled) {
  background: #f3f4f6;
}

.purchase-dialog-actions button:hover:not(:disabled) {
  background: #606268;
}

.purchase-dialog-actions button:focus-visible {
  outline: 3px solid #111827;
  outline-offset: 2px;
}

.purchase-dialog-actions button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
</style>
