import {
  selectIsFavorite,
  selectToggleFavorite,
  useFavoritesStore,
} from '../store/favoritesStore'

interface FavoriteButtonProps {
  id: string
  name: string
}

// Botón compartido por el listado y el detalle: ambos leen el mismo store.
function FavoriteButton({ id, name }: FavoriteButtonProps) {
  const isFavorite = useFavoritesStore(selectIsFavorite(id))
  const toggleFavorite = useFavoritesStore(selectToggleFavorite)

  return (
    <button
      type="button"
      className="secondary-button"
      onClick={() => toggleFavorite(id)}
      aria-pressed={isFavorite}
      aria-label={
        isFavorite
          ? `Quitar ${name} de favoritas`
          : `Marcar ${name} como favorita`
      }
    >
      {isFavorite ? '★ Favorita' : '☆ Marcar favorita'}
    </button>
  )
}

export default FavoriteButton
