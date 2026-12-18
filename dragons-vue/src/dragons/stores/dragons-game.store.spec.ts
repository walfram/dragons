import { afterEach, describe, expect, it, vi } from 'vitest'
import { createPinia, setActivePinia } from 'pinia'
import { useDragonsGameStore } from '@/dragons/stores/dragons-game.store'

describe('dragons game store', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('persists game state and restores it after the store is recreated', async () => {
    setActivePinia(createPinia())
    const store = useDragonsGameStore()
    const startedGame = {
      gameId: 'game-id',
      lives: 3,
      gold: 100,
      level: 1,
      score: 0,
      highScore: 0,
      turn: 0,
    }
    const purchase = {
      shoppingSuccess: true,
      gold: 50,
      lives: 3,
      level: 1,
      turn: 1,
    }
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => ({
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        text: async () =>
          JSON.stringify(
            String(input).includes('/shop/buy/')
              ? purchase
              : startedGame,
          ),
      })),
    )

    await expect(store.startNewGame()).resolves.toBe(true)
    await expect(store.buyItem('hpot')).resolves.toBe(true)
    expect(store.lastActionMessage).toBe('Purchase successful.')
    expect(store.lastActionSuccess).toBe(true)

    setActivePinia(createPinia())
    const restoredStore = useDragonsGameStore()
    expect(restoredStore.gameId).toBe('game-id')
    expect(restoredStore.gameState).toEqual({ ...startedGame, gold: 50, turn: 1 })
  })

  it('loads quests and shop items from the array responses', async () => {
    setActivePinia(createPinia())
    const store = useDragonsGameStore()
    store.gameId = 'game-id'
    const message = {
      adId: 'quest-1',
      message: 'Help the village',
      reward: 10,
      expiresIn: 5,
      probability: 'Sure thing',
      encrypted: null,
    }
    const base64Message = {
      adId: 'YWRJZA==',
      message: 'SGVsbG8gV29ybGQh',
      reward: 20,
      expiresIn: 3,
      probability: 'U3VyZSB0aGluZw==',
      encrypted: 1,
    }
    const rot13Message = {
      adId: 'nq-vq-2',
      message: 'Uryyb jbeyq!',
      reward: 25,
      expiresIn: 4,
      probability: 'Cvrpr bs pnxr',
      encrypted: 2,
    }
    const item = { id: 'item-1', name: 'Potion', cost: 5 }
    const solveResponse = {
      success: true,
      lives: 3,
      gold: 100,
      score: 10,
      highScore: 10,
      turn: 1,
      message: 'Quest completed.',
    }
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      const body = url.includes('/solve/')
        ? solveResponse
        : url.endsWith('/messages')
          ? [message, base64Message, rot13Message]
          : [item]
      return {
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        text: async () => JSON.stringify(body),
      }
    })
    vi.stubGlobal(
      'fetch',
      fetchMock,
    )

    await expect(store.loadGameData()).resolves.toBe(true)
    expect(store.messages).toEqual([
      message,
      { ...base64Message, adId: 'adId', message: 'Hello World!', probability: 'Sure thing' },
      { ...rot13Message, adId: 'ad-id-2', message: 'Hello world!', probability: 'Piece of cake' },
    ])
    expect(store.shopItems).toEqual([item])
    expect(store.errorMessage).toBeNull()

    await expect(store.solveQuest('adId')).resolves.toBe(true)
    expect(fetchMock.mock.calls.some(([input]) => String(input).endsWith('/solve/adId'))).toBe(true)
  })

  it.each([true, false])('tracks quest outcome %s separately from request success', async (success) => {
    setActivePinia(createPinia())
    const store = useDragonsGameStore()
    store.gameId = 'game-id'
    const solveResponse = {
      success,
      lives: 3,
      gold: 100,
      score: 10,
      highScore: 10,
      turn: 1,
      message: success ? 'Quest completed.' : 'Quest failed.',
    }
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => ({
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        text: async () =>
          String(input).includes('/solve/')
            ? JSON.stringify(solveResponse)
            : JSON.stringify([]),
      })),
    )

    await expect(store.solveQuest('quest-1')).resolves.toBe(true)
    expect(store.lastActionSuccess).toBe(success)
    expect(store.lastActionMessage).toBe(solveResponse.message)
  })

  it('refreshes messages and advances the turn after a successful reputation check', async () => {
    setActivePinia(createPinia())
    const store = useDragonsGameStore()
    store.gameId = 'game-id'
    store.gameState = {
      gameId: 'game-id',
      lives: 3,
      gold: 100,
      level: 1,
      score: 0,
      highScore: 0,
      turn: 4,
    }
    store.messages = [
      {
        adId: 'expiring-quest',
        message: 'Quest about to expire',
        reward: 10,
        expiresIn: 1,
        probability: 'Sure thing',
        encrypted: null,
      },
    ]
    const replacementMessage = {
      adId: 'replacement-quest',
      message: 'A new quest',
      reward: 20,
      expiresIn: 4,
      probability: 'Piece of cake',
      encrypted: null,
    }
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      const body = url.endsWith('/investigate/reputation')
        ? { people: 1, state: 2, underworld: 3 }
        : [replacementMessage]
      return {
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        text: async () => JSON.stringify(body),
      }
    })
    vi.stubGlobal('fetch', fetchMock)

    await expect(store.investigate()).resolves.toBe(true)

    expect(store.reputation).toEqual({ people: 1, state: 2, underworld: 3 })
    expect(store.messages).toEqual([replacementMessage])
    expect(store.gameState?.turn).toBe(5)
    expect(fetchMock.mock.calls.map(([input]) => String(input))).toEqual([
      '/game-id/investigate/reputation',
      '/game-id/messages',
    ])
  })

  it('shows the game-over message when solving returns HTTP 410', async () => {
    setActivePinia(createPinia())
    const store = useDragonsGameStore()
    store.gameId = 'game-id'
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        status: 410,
        headers: new Headers({ 'content-type': 'application/json' }),
        text: async () => JSON.stringify({}),
      })),
    )

    await expect(store.solveQuest('quest-1')).resolves.toBe(false)
    expect(store.errorMessage).toBe('game over')
  })

  it('shows game over when refreshing game data returns HTTP 410', async () => {
    setActivePinia(createPinia())
    const store = useDragonsGameStore()
    store.gameId = 'game-id'
    const fetchMock = vi.fn(async () => ({
      status: 410,
      headers: new Headers({ 'content-type': 'application/json' }),
      text: async () => JSON.stringify({ status: 'Game Over' }),
    }))
    vi.stubGlobal(
      'fetch',
      fetchMock,
    )

    await expect(store.loadGameData()).resolves.toBe(false)
    expect(store.errorMessage).toBe('game over')
    expect(store.isGameOver).toBe(true)

    await expect(store.investigate()).resolves.toBe(false)
    expect(fetchMock).toHaveBeenCalledTimes(2)
  })

  it('does not treat HTTP 404 as game over', async () => {
    setActivePinia(createPinia())
    const store = useDragonsGameStore()
    store.gameId = 'game-id'
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        status: 404,
        headers: new Headers({ 'content-type': 'application/json' }),
        text: async () => JSON.stringify({}),
      })),
    )

    await expect(store.loadGameData()).resolves.toBe(false)
    expect(store.errorMessage).toContain('404')
    expect(store.isGameOver).toBe(false)
  })

  it.each(['/game-id/messages', '/game-id/shop'])(
    'reports HTTP 404 when %s returns an HTML error page',
    async (missingEndpoint) => {
      setActivePinia(createPinia())
      const store = useDragonsGameStore()
      store.gameId = 'game-id'
      vi.stubGlobal(
        'fetch',
        vi.fn(async (input: RequestInfo | URL) => {
          if (String(input) === missingEndpoint) {
            return {
              status: 404,
              headers: new Headers({ 'content-type': 'text/html' }),
              text: async () => '<html><body>Not found</body></html>',
            }
          }

          return {
            status: 200,
            headers: new Headers({ 'content-type': 'application/json' }),
            text: async () => '[]',
          }
        }),
      )

      await expect(store.loadGameData()).resolves.toBe(false)
      expect(store.errorMessage).toContain('404')
      expect(store.isGameOver).toBe(false)
    },
  )

  it('reports HTTP 404 when solving returns an HTML error page', async () => {
    setActivePinia(createPinia())
    const store = useDragonsGameStore()
    store.gameId = 'game-id'
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        status: 404,
        headers: new Headers({ 'content-type': 'text/html' }),
        text: async () => '<html><body>Not found</body></html>',
      })),
    )

    await expect(store.solveQuest('quest-1')).resolves.toBe(false)
    expect(store.errorMessage).toContain('404')
    expect(store.isGameOver).toBe(false)
  })

  it('reports an intermittent HTTP 400 without treating it as game over', async () => {
    setActivePinia(createPinia())
    const store = useDragonsGameStore()
    store.gameId = 'game-id'
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        status: 400,
        headers: new Headers({ 'content-type': 'application/json' }),
        text: async () => JSON.stringify({}),
      })),
    )

    await expect(store.solveQuest('quest-1')).resolves.toBe(false)
    expect(store.errorMessage).toContain('400')
    expect(store.isGameOver).toBe(false)
  })

  it('reports malformed messages responses without corrupting the quest list', async () => {
    setActivePinia(createPinia())
    const store = useDragonsGameStore()
    store.gameId = 'game-id'
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => ({
        status: 200,
        headers: new Headers({ 'content-type': 'application/json' }),
        text: async () =>
          String(input).endsWith('/messages')
            ? JSON.stringify({ messages: null })
            : JSON.stringify([]),
      })),
    )

    await expect(store.loadGameData()).resolves.toBe(false)
    expect(store.messages).toEqual([])
    expect(store.errorMessage).toContain('Invalid input')
  })
})
