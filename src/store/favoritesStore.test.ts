import { beforeEach, describe, expect, it } from 'vitest'
import { FAVORITES_STORAGE_KEY, useFavoritesStore } from './favoritesStore'

describe('favoritesStore', () => {
  beforeEach(() => {
    useFavoritesStore.setState({ favoriteIds: [] })
    localStorage.clear()
  })

  it('agrega y quita un favorito sin mutar el arreglo anterior', () => {
    const initial = useFavoritesStore.getState().favoriteIds

    useFavoritesStore.getState().toggleFavorite('bitcoin')
    const afterAdd = useFavoritesStore.getState().favoriteIds

    expect(afterAdd).toEqual(['bitcoin'])
    expect(afterAdd).not.toBe(initial)
    expect(initial).toEqual([])

    useFavoritesStore.getState().toggleFavorite('bitcoin')

    expect(useFavoritesStore.getState().favoriteIds).toEqual([])
    expect(afterAdd).toEqual(['bitcoin'])
  })

  it('persiste únicamente los favoritos en localStorage', () => {
    useFavoritesStore.getState().toggleFavorite('solana')

    const stored = JSON.parse(localStorage.getItem(FAVORITES_STORAGE_KEY) ?? '{}')

    expect(stored.state).toEqual({ favoriteIds: ['solana'] })
  })

  it('recupera los favoritos guardados al rehidratar el store', async () => {
    localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify({ state: { favoriteIds: ['ethereum'] }, version: 0 }),
    )

    await useFavoritesStore.persist.rehydrate()

    expect(useFavoritesStore.getState().favoriteIds).toEqual(['ethereum'])
  })
})
