import { useEffect, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import type { Crypto } from '../types/crypto'
import type { Currency } from '../types/api'
import { fetchCryptoById } from '../services/criptoServices'
import StatusMessage from '../components/StatusMessage'
import FavoriteButton from '../components/FavoriteButton'
import { formatCurrency } from '../utils/formatCurrency'

const validCurrencies: Currency[] = ['usd', 'eur', 'ars']

interface DetailResult {
  key: string
  crypto: Crypto | null
  error: string
}

function CryptoDetailPage() {
  const { id = '' } = useParams()
  const [searchParams] = useSearchParams()
  const [retry, setRetry] = useState(0)

  const currencyParam = searchParams.get('currency')
  const currency: Currency = validCurrencies.includes(currencyParam as Currency)
    ? (currencyParam as Currency)
    : 'usd'

  const requestKey = `${id}|${currency}|${retry}`
  const [result, setResult] = useState<DetailResult | null>(null)

  useEffect(() => {
    const controller = new AbortController()

    fetchCryptoById(id, currency, controller.signal)
      .then((crypto) =>
        setResult({ key: requestKey, crypto, error: '' }),
      )
      .catch((error: unknown) => {
        if (controller.signal.aborted) return

        setResult({
          key: requestKey,
          crypto: null,
          error:
            error instanceof Error
              ? error.message
              : 'No se pudo obtener la cotización.',
        })
      })

    return () => controller.abort()
  }, [id, currency, requestKey])

  const current = result?.key === requestKey ? result : null

  if (!current) {
    return (
      <main className="container main-content">
        <StatusMessage type="loading" message="Cargando cotización..." />
      </main>
    )
  }

  if (current.error) {
    return (
      <main className="container main-content">
        <StatusMessage
          type="error"
          message={current.error}
          onRetry={() => setRetry((value) => value + 1)}
        />
        <Link to="/" className="secondary-button">
          Volver a cotizaciones
        </Link>
      </main>
    )
  }

  const crypto = current.crypto

  if (!crypto) {
    return (
      <main className="container main-content">
        <section className="query-panel">
          <h1>Criptomoneda no encontrada</h1>

          <p>
            No encontramos una criptomoneda con el identificador solicitado.
          </p>

          <Link to="/" className="secondary-button">
            Volver a cotizaciones
          </Link>
        </section>
      </main>
    )
  }

  return (
    <main className="container main-content">
      <section className="intro">
        <p className="eyebrow">DETALLE DE COTIZACIÓN</p>
        <h1>{crypto.name}</h1>

        <p className="intro-text">
          Información de la criptomoneda seleccionada.
        </p>
      </section>

      <section className="query-panel">
        <h2>{crypto.name}</h2>

        <p>
          <strong>Identificador:</strong> {crypto.id}
        </p>

        <p>
          <strong>Símbolo:</strong> {crypto.symbol.toUpperCase()}
        </p>

        <p>
          <strong>Precio:</strong>{' '}
            {formatCurrency(crypto.price, 'usd')}
        </p>

        <div className="card-actions">
          <FavoriteButton id={crypto.id} name={crypto.name} />

          <Link to="/" className="secondary-button">
            Volver a cotizaciones
          </Link>
        </div>
      </section>
    </main>
  )
}

export default CryptoDetailPage
