import type { Crypto } from '../types/crypto'
import type { CoinGeckoResponse, Currency } from '../types/api'

// La dirección de la API solo se conoce en esta capa.
const API_URL = 'https://api.coingecko.com/api/v3/simple/price'

const cryptoMetadata = [
  { id: 'bitcoin', name: 'Bitcoin', symbol: 'btc' },
  { id: 'ethereum', name: 'Ethereum', symbol: 'eth' },
  { id: 'solana', name: 'Solana', symbol: 'sol' },
] as const

// Convierte la respuesta externa ({ bitcoin: { usd: 1 } }) en la forma que usa
// la interfaz ({ id, name, symbol, price }). Descarta precios inválidos.
function toCryptos(data: CoinGeckoResponse, currency: Currency): Crypto[] {
  return cryptoMetadata.flatMap((crypto) => {
    const price = data[crypto.id]?.[currency]

    if (typeof price !== 'number' || !Number.isFinite(price)) {
      return []
    }

    return [
      {
        id: crypto.id,
        name: crypto.name,
        symbol: crypto.symbol,
        price,
      },
    ]
  })
}

export async function fetchCryptos(
  currency: Currency,
  signal?: AbortSignal,
): Promise<Crypto[]> {
  const params = new URLSearchParams({
    ids: cryptoMetadata.map((crypto) => crypto.id).join(','),
    vs_currencies: currency,
  })

  let response: Response

  try {
    response = await fetch(`${API_URL}?${params.toString()}`, { signal })
  } catch (error) {
    // Una cancelación se propaga tal cual: el llamador sabe que la ignoró.
    if (signal?.aborted) throw error

    throw new Error(
      'No se pudo conectar con el servicio de cotizaciones. Revisá tu conexión.',
      { cause: error },
    )
  }

  if (!response.ok) {
    throw new Error(
      `Error HTTP ${response.status}: no se pudieron obtener las cotizaciones.`,
    )
  }

  const data = (await response.json()) as CoinGeckoResponse

  return toCryptos(data, currency)
}

export async function fetchCryptoById(
  id: string,
  currency: Currency,
  signal?: AbortSignal,
): Promise<Crypto | null> {
  if (!cryptoMetadata.some((crypto) => crypto.id === id)) {
    return null
  }

  const cryptos = await fetchCryptos(currency, signal)

  return cryptos.find((crypto) => crypto.id === id) ?? null
}
