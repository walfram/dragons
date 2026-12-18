import type { Ref } from 'vue'
import { StartGameResponse as StartGameResponseSchema } from '@/dragons/api/generated/schemas/index.zod'
import type { StartGameResponse } from '@/dragons/api/generated/schemas/index.zod'

const savedGameStorageKey = 'dragons-game'

type SavedGame = {
  gameId: string
  gameState: StartGameResponse
}

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'An unexpected game persistence error occurred.'

export const useDragonsGamePersistence = (errorMessage: Ref<string | null>) => {
  const restoreSavedGame = (): SavedGame | null => {
    try {
      const savedGameJson = localStorage.getItem(savedGameStorageKey)
      if (!savedGameJson) {
        return null
      }

      const savedGame: unknown = JSON.parse(savedGameJson)
      if (
        typeof savedGame !== 'object' ||
        savedGame === null ||
        !('gameId' in savedGame) ||
        !('gameState' in savedGame) ||
        typeof savedGame.gameId !== 'string'
      ) {
        throw new Error('Saved game data is invalid.')
      }

      const parsedGameState = StartGameResponseSchema.safeParse(savedGame.gameState)
      if (!parsedGameState.success || parsedGameState.data.gameId !== savedGame.gameId) {
        throw new Error('Saved game data is invalid.')
      }

      return {
        gameId: savedGame.gameId,
        gameState: parsedGameState.data,
      }
    } catch (error) {
      errorMessage.value = `Unable to restore the saved game: ${getErrorMessage(error)}`
      return null
    }
  }

  const persistCurrentGame = (gameId: string, gameState: StartGameResponse): void => {
    try {
      localStorage.setItem(savedGameStorageKey, JSON.stringify({ gameId, gameState }))
    } catch (error) {
      errorMessage.value = `Unable to save the current game: ${getErrorMessage(error)}`
    }
  }

  return { restoreSavedGame, persistCurrentGame }
}
