import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface FavoritesState {
  favoriteIds: string[]
  toggleFavorite: (id: string) => void
}

export const FAVORITES_STORAGE_KEY = 'pulso-abierto-favorites'

// Store global únicamente para los favoritos: es el único dato que se comparte
// entre el listado y el detalle y que debe sobrevivir a una recarga.
export const useFavoritesStore = create<FavoritesState>()(
  persist(
    (set) => ({
      favoriteIds: [],

      // Actualización inmutable: siempre se crea un arreglo nuevo.
      toggleFavorite: (id) =>
        set((state) => ({
          favoriteIds: state.favoriteIds.includes(id)
            ? state.favoriteIds.filter((favoriteId) => favoriteId !== id)
            : [...state.favoriteIds, id],
        })),
    }),
    {
      name: FAVORITES_STORAGE_KEY,
      // Solo se persisten los datos; las acciones y cualquier estado de vista no.
      partialize: (state) => ({ favoriteIds: state.favoriteIds }),
    },
  ),
)

// Selectores: cada componente consulta únicamente lo que necesita.
export const selectIsFavorite = (id: string) => (state: FavoritesState) =>
  state.favoriteIds.includes(id)

export const selectFavoriteIds = (state: FavoritesState) => state.favoriteIds

export const selectFavoritesCount = (state: FavoritesState) =>
  state.favoriteIds.length

export const selectToggleFavorite = (state: FavoritesState) =>
  state.toggleFavorite
