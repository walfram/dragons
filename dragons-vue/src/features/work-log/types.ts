export interface WorkLogEntry {
  title: string
  description: string
  recurring: boolean
}

export type WithFreshness = { fresh: boolean }
