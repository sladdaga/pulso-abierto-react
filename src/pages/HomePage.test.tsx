import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import HomePage from './HomePage'
import CryptoDetailPage from './CryptoDetailPage'
import { useFavoritesStore } from '../store/favoritesStore'
import { fetchCryptoById, fetchCryptos } from '../services/criptoServices'
import type { Crypto } from '../types/crypto'

// Nunca se llama a CoinGecko desde las pruebas: se reemplaza la capa de servicio.
vi.mock('../services/criptoServices')

const bitcoin: Crypto = { id: 'bitcoin', name: 'Bitcoin', symbol: 'btc', price: 65000 }
const ethereum: Crypto = { id: 'ethereum', name: 'Ethereum', symbol: 'eth', price: 3200 }

function renderApp() {
  return render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/criptomonedas/:id" element={<CryptoDetailPage />} />
      </Routes>
    </MemoryRouter>,
  )
}

async function searchFor(term: string) {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('Buscar criptomoneda'), term)
  await user.click(screen.getByRole('button', { name: 'Buscar' }))
  return user
}

describe('HomePage', () => {
  beforeEach(() => {
    vi.mocked(fetchCryptos).mockReset()
    vi.mocked(fetchCryptoById).mockReset()
    useFavoritesStore.setState({ favoriteIds: [] })
  })

  it('muestra la carga y luego el resultado', async () => {
    let resolveRequest!: (value: Crypto[]) => void
    vi.mocked(fetchCryptos).mockReturnValue(
      new Promise((resolve) => {
        resolveRequest = resolve
      }),
    )

    renderApp()
    await searchFor('bit')

    expect(screen.getByRole('status')).toHaveTextContent('Cargando cotizaciones...')

    resolveRequest([bitcoin, ethereum])

    expect(await screen.findByText('Se encontró 1 criptomoneda.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Bitcoin' })).toBeInTheDocument()
    expect(screen.queryByText('Cargando cotizaciones...')).not.toBeInTheDocument()
  })

  it('muestra un mensaje cuando no hay datos que coincidan', async () => {
    vi.mocked(fetchCryptos).mockResolvedValue([bitcoin, ethereum])

    renderApp()
    await searchFor('zzz')

    expect(
      await screen.findByText('No se encontraron criptomonedas con esos criterios.'),
    ).toBeInTheDocument()
  })

  it('muestra un error comprensible y permite reintentar', async () => {
    vi.mocked(fetchCryptos)
      .mockRejectedValueOnce(new Error('Error HTTP 500: no se pudieron obtener las cotizaciones.'))
      .mockResolvedValueOnce([bitcoin])

    renderApp()
    const user = await searchFor('bit')

    expect(await screen.findByRole('alert')).toHaveTextContent('Error HTTP 500')

    await user.click(screen.getByRole('button', { name: 'Reintentar' }))

    expect(await screen.findByText('Se encontró 1 criptomoneda.')).toBeInTheDocument()
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
    expect(fetchCryptos).toHaveBeenCalledTimes(2)
  })

  it('el filtro de favoritas se actualiza al quitar un favorito', async () => {
    vi.mocked(fetchCryptos).mockResolvedValue([bitcoin, ethereum])
    useFavoritesStore.setState({ favoriteIds: ['bitcoin'] })

    renderApp()
    const user = await searchFor('it')
    await user.click(screen.getByLabelText(/Mostrar solo favoritas/))

    await user.click(
      await screen.findByRole('button', { name: 'Quitar Bitcoin de favoritas' }),
    )

    expect(
      await screen.findByText('No se encontraron criptomonedas con esos criterios.'),
    ).toBeInTheDocument()
  })

  it('un favorito marcado en el listado aparece marcado en el detalle', async () => {
    vi.mocked(fetchCryptos).mockResolvedValue([bitcoin])
    vi.mocked(fetchCryptoById).mockResolvedValue(bitcoin)

    renderApp()
    const user = await searchFor('bit')

    await user.click(
      await screen.findByRole('button', { name: 'Marcar Bitcoin como favorita' }),
    )
    expect(screen.getByLabelText(/Mostrar solo favoritas \(1\)/)).toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Ver detalles' }))

    expect(
      await screen.findByRole('button', { name: 'Quitar Bitcoin de favoritas' }),
    ).toHaveAttribute('aria-pressed', 'true')
  })
})
