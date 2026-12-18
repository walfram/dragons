import { defineStore } from 'pinia'
import type { WithFreshness, WorkLogEntry } from '@/features/work-log/types.ts'
import sampleEntries from './work-log-entries.json'
import { ref } from 'vue'

export const useWorkLogStore = defineStore('work-log', () => {
  const available: (WorkLogEntry & WithFreshness)[] = [
    ...sampleEntries.map((entry) => ({ ...entry, fresh: true })),
  ]

  const entries = ref<(WorkLogEntry & WithFreshness)[]>([])

  const addWorkLogEntry = () => {
    const entry = available.pop()
    if (entry) {
      entries.value.unshift(entry)
    } else {
      console.log('no more entries')
    }
  }

  return {
    entries,
    addWorkLogEntry,
  }
})
