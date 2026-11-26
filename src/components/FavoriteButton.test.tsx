import { beforeEach, describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import FavoriteButton from './FavoriteButton'
import { useFavoritesStore } from '../store/favoritesStore'

describe('FavoriteButton', () => {
  beforeEach(() => {
    useFavoritesStore.setState({ favoriteIds: [] })
  })

  it('permite marcar y desmarcar una criptomoneda y refleja el cambio', async () => {
    const user = userEvent.setup()
    render(<FavoriteButton id="bitcoin" name="Bitcoin" />)

    const markButton = screen.getByRole('button', {
      name: 'Marcar Bitcoin como favorita',
    })
    expect(markButton).toHaveAttribute('aria-pressed', 'false')

    await user.click(markButton)

    const unmarkButton = screen.getByRole('button', {
      name: 'Quitar Bitcoin de favoritas',
    })
    expect(unmarkButton).toHaveAttribute('aria-pressed', 'true')
    expect(unmarkButton).toHaveTextContent('Favorita')

    await user.click(unmarkButton)

    expect(
      screen.getByRole('button', { name: 'Marcar Bitcoin como favorita' }),
    ).toHaveAttribute('aria-pressed', 'false')
  })

  it('se puede accionar con el teclado', async () => {
    const user = userEvent.setup()
    render(<FavoriteButton id="solana" name="Solana" />)

    await user.tab()
    await user.keyboard('{Enter}')

    expect(
      screen.getByRole('button', { name: 'Quitar Solana de favoritas' }),
    ).toBeInTheDocument()
  })
})
