import { useEffect, useRef, useState } from 'react'
import type { Crypto } from '../types/crypto'
import type { Currency } from '../types/api'
import { fetchCryptos } from '../services/criptoServices'
import {
  selectFavoriteIds,
  useFavoritesStore,
} from '../store/favoritesStore'

import QueryControls from '../components/QueryControls'
import StatusMessage from '../components/StatusMessage'
import CryptoList from '../components/CryptoList'

// Estado de la solicitud. "Sin datos" no se guarda: se deriva del resultado.
type RequestStatus = 'initial' | 'loading' | 'error' | 'loaded'

function HomePage() {
  // Estado local de la vista.
  const [cryptos, setCryptos] = useState<Crypto[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCurrency, setSelectedCurrency] = useState<Currency>('usd')
  const [onlyFavorites, setOnlyFavorites] = useState(false)
  const [status, setStatus] = useState<RequestStatus>('initial')
  const [errorMessage, setErrorMessage] = useState('')

  // Estado compartido: solo se lee la lista de ids favoritos.
  const favoriteIds = useFavoritesStore(selectFavoriteIds)

  // Consulta vigente: permite descartar respuestas de consultas anteriores.
  const abortRef = useRef<AbortController | null>(null)

  useEffect(() => () => abortRef.current?.abort(), [])

  // Datos derivados.
  const filteredCryptos = cryptos.filter((crypto) => {
    const matchesSearch = crypto.name
      .toLowerCase()
      .includes(searchTerm.trim().toLowerCase())

    const matchesFavorites = !onlyFavorites || favoriteIds.includes(crypto.id)

    return matchesSearch && matchesFavorites
  })
  const visibleCount = filteredCryptos.length
  const isEmpty = status === 'loaded' && visibleCount === 0

  async function handleSearch() {
    // Cancela la consulta anterior: solo la última puede actualizar la pantalla.
    abortRef.current?.abort()
    const controller = new AbortController()
    abortRef.current = controller

    setStatus('loading')
    setErrorMessage('')

    try {
      const fetched = await fetchCryptos(selectedCurrency, controller.signal)

      if (controller.signal.aborted) return

      setCryptos(fetched)
      setStatus('loaded')
    } catch (error) {
      if (controller.signal.aborted) return

      setErrorMessage(
        error instanceof Error
          ? error.message
          : 'No se pudo realizar la consulta. Intentá nuevamente.',
      )
      setStatus('error')
    }
  }

  return (
    <main className="container main-content">
      <section className="intro">
        <p className="eyebrow">MERCADO CRIPTO</p>

        <h1>
          El mercado cripto,
          <br />
          en un solo lugar.
        </h1>

        <p className="intro-text">
          Consultá los precios de Bitcoin, Ethereum y Solana
          en la moneda que elijas.
        </p>
      </section>

      <QueryControls
        searchTerm={searchTerm}
        selectedCurrency={selectedCurrency}
        onlyFavorites={onlyFavorites}
        onSearchChange={setSearchTerm}
        onCurrencyChange={setSelectedCurrency}
        onFavoritesChange={setOnlyFavorites}
        onSearch={handleSearch}
      />

      <section className="results-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">MERCADO ACTUAL</p>
            <h2>Cotizaciones disponibles</h2>
          </div>

          <span className="currency-label">
            {selectedCurrency.toUpperCase()} · Moneda
          </span>
        </div>

        {status === 'loading' && (
          <StatusMessage type="loading" message="Cargando cotizaciones..." />
        )}

        {status === 'error' && (
          <StatusMessage
            type="error"
            message={errorMessage}
            onRetry={handleSearch}
          />
        )}

        {isEmpty && (
          <StatusMessage
            type="empty"
            message="No se encontraron criptomonedas con esos criterios."
          />
        )}

        {status === 'loaded' && !isEmpty && (
          <>
            <StatusMessage
              type="success"
              message={
                visibleCount === 1
                  ? 'Se encontró 1 criptomoneda.'
                  : `Se encontraron ${visibleCount} criptomonedas.`
              }
            />

            <CryptoList cryptos={filteredCryptos} currency={selectedCurrency} />
          </>
        )}
      </section>
    </main>
  )
}

export default HomePage
