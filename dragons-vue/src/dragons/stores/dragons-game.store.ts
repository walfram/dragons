import { defineStore } from 'pinia'
import { ref } from 'vue'
import type { ZodType } from 'zod'
import {
  buyShopItem,
  getMessages,
  getShopItems,
  investigateReputation,
  solveMessage,
  startGame,
} from '@/dragons/api/generated/dragons'
import type {
  Message,
  PurchaseResponse,
  ReputationResponse,
  ShopItem,
  SolveMessageResponse,
  StartGameResponse,
} from '@/dragons/api/generated/schemas/index.zod'
import {
  MessagesResponse,
  PurchaseResponse as PurchaseResponseSchema,
  ReputationResponse as ReputationResponseSchema,
  ShopResponse,
  SolveMessageResponse as SolveMessageResponseSchema,
  StartGameResponse as StartGameResponseSchema,
} from '@/dragons/api/generated/schemas/index.zod'
import { useDragonsGamePersistence } from '@/dragons/services/dragons-game-persistence'

export type GameStats = Pick<
  StartGameResponse,
  'lives' | 'gold' | 'level' | 'score' | 'highScore' | 'turn'
>

class GameOverError extends Error {
  constructor() {
    super('game over')
    this.name = 'GameOverError'
  }
}

const getResponseData = async <T>(
  responsePromise: Promise<{ data: unknown; status: number }>,
  schema: ZodType<T>,
): Promise<T> => {
  const response = await responsePromise
  if (response.status === 410) {
    throw new GameOverError()
  }
  if (response.status !== 200) {
    throw new Error(`Dragons API request failed with status ${response.status}.`)
  }
  return schema.parse(response.data)
}

const decodeMessageField = (value: string, encryption: Message['encrypted']): string => {
  if (encryption === 1) {
    const binary = atob(value)
    const bytes = Uint8Array.from(binary, (character) => character.charCodeAt(0))
    return new TextDecoder().decode(bytes)
  }
  if (encryption === 2) {
    return value.replace(/[a-z]/gi, (character) => {
      const base = character >= 'a' && character <= 'z' ? 97 : 65
      return String.fromCharCode(((character.charCodeAt(0) - base + 13) % 26) + base)
    })
  }
  return value
}

const decodeMessage = (message: Message): Message => {
  if (message.encrypted !== 1 && message.encrypted !== 2) {
    return message
  }

  return {
    ...message,
    adId: decodeMessageField(message.adId, message.encrypted),
    message: decodeMessageField(message.message, message.encrypted),
    probability: decodeMessageField(message.probability, message.encrypted),
  }
}

const getMessagesData = async (currentGameId: string): Promise<Message[]> => {
  const data = await getResponseData(getMessages(currentGameId), MessagesResponse)
  console.log('getMessagesData data:', data)
  return data.map(decodeMessage)
}

const getShopItemsData = async (currentGameId: string): Promise<ShopItem[]> => {
  const data = await getResponseData(getShopItems(currentGameId), ShopResponse)
  console.log('getShopItemsData data:', data)
  return data
}

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : 'An unexpected Dragons API error occurred.'

export const useDragonsGameStore = defineStore('dragons-game', () => {
  const gameId = ref<string | null>(null)
  const gameState = ref<StartGameResponse | null>(null)
  const messages = ref<Message[]>([])
  const shopItems = ref<ShopItem[]>([])
  const reputation = ref<ReputationResponse | null>(null)
  const isLoading = ref(false)
  const errorMessage = ref<string | null>(null)
  const lastActionMessage = ref<string | null>(null)
  const lastActionSuccess = ref<boolean | null>(null)
  const isGameOver = ref(false)

  const { restoreSavedGame, persistCurrentGame } = useDragonsGamePersistence(errorMessage)
  const savedGame = restoreSavedGame()
  if (savedGame) {
    gameId.value = savedGame.gameId
    gameState.value = savedGame.gameState
  }

  const runRequest = async <T>(
    request: () => Promise<T>,
    onSuccess: (result: T) => void,
  ): Promise<boolean> => {
    errorMessage.value = null
    isLoading.value = true
    try {
      onSuccess(await request())
      return true
    } catch (error) {
      if (error instanceof GameOverError) {
        isGameOver.value = true
      }
      errorMessage.value = getErrorMessage(error)
      return false
    } finally {
      isLoading.value = false
    }
  }

  const requireGameId = (): string => {
    if (isGameOver.value) {
      throw new GameOverError()
    }
    if (!gameId.value) {
      throw new Error('Start a new game before performing this action.')
    }
    return gameId.value
  }

  const startNewGame = async (): Promise<boolean> =>
    runRequest(() => getResponseData(startGame(), StartGameResponseSchema), (startedGame) => {
      gameId.value = startedGame.gameId
      gameState.value = startedGame
      persistCurrentGame(startedGame.gameId, startedGame)
      messages.value = []
      shopItems.value = []
      reputation.value = null
      lastActionMessage.value = null
      lastActionSuccess.value = null
      isGameOver.value = false
    })

  const loadGameData = async (): Promise<boolean> =>
    runRequest(async () => {
      const currentGameId = requireGameId()
      const [loadedMessages, shopData] = await Promise.all([
        getMessagesData(currentGameId),
        getShopItemsData(currentGameId),
      ])
      return { loadedMessages, shopData }
    }, ({ loadedMessages, shopData }) => {
      messages.value = loadedMessages
      shopItems.value = shopData
    })

  const investigate = async (): Promise<boolean> => {
    const investigated = await runRequest(
      () => getResponseData(investigateReputation(requireGameId()), ReputationResponseSchema),
      (result) => {
        reputation.value = result
        if (gameState.value) {
          updateStats({ turn: gameState.value.turn + 1 })
        }
      },
    )

    if (investigated) {
      await refreshMessages()
    }
    return investigated
  }

  const updateStats = (updates: Partial<GameStats>) => {
    if (gameId.value && gameState.value) {
      gameState.value = { ...gameState.value, ...updates }
      persistCurrentGame(gameId.value, gameState.value)
    }
  }

  const refreshMessages = async (): Promise<boolean> =>
    runRequest(
      () => getMessagesData(requireGameId()),
      (result) => {
        messages.value = result
      },
    )

  const solveQuest = async (adId: string): Promise<boolean> => {
    lastActionMessage.value = null
    lastActionSuccess.value = null
    const solved = await runRequest(
      () => getResponseData(solveMessage(requireGameId(), adId), SolveMessageResponseSchema),
      (result: SolveMessageResponse) => {
        updateStats({
          lives: result.lives,
          gold: result.gold,
          score: result.score,
          highScore: result.highScore,
          turn: result.turn,
        })
        lastActionMessage.value = result.message
        lastActionSuccess.value = result.success
      },
    )

    if (solved) {
      await refreshMessages()
    }
    return solved
  }

  const buyItem = async (itemId: string): Promise<boolean> =>
    runRequest(
      () => getResponseData(buyShopItem(requireGameId(), itemId), PurchaseResponseSchema),
      (result: PurchaseResponse) => {
        updateStats({
          gold: result.gold,
          lives: result.lives,
          level: result.level,
          turn: result.turn,
        })
        lastActionMessage.value = result.shoppingSuccess ? 'Purchase successful.' : 'Purchase failed.'
        lastActionSuccess.value = result.shoppingSuccess
      },
    )

  return {
    gameId,
    gameState,
    messages,
    shopItems,
    reputation,
    isLoading,
    errorMessage,
    lastActionMessage,
    lastActionSuccess,
    isGameOver,
    startNewGame,
    loadGameData,
    investigate,
    solveQuest,
    buyItem,
  }
})
