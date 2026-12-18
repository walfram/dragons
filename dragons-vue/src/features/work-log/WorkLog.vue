<script setup lang="ts">
import WorkLogEntries from '@/features/work-log/WorkLogEntries.vue'
import WorkLogCreateButton from '@/features/work-log/WorkLogCreateButton.vue'
import WorkLogItemPopup from '@/features/work-log/WorkLogItemPopup.vue'
import { ref, watch } from 'vue'

const popupOpen = ref(false)

watch(popupOpen, () => console.log('popup open', popupOpen.value))

function onCreateWorkLogClick() {
  popupOpen.value = true
}
</script>

<template>
  <WorkLogEntries />
  <WorkLogCreateButton @click="onCreateWorkLogClick" />
  <WorkLogItemPopup v-model="popupOpen" />
</template>
