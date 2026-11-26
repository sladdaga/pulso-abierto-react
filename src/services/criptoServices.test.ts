import { afterEach, describe, expect, it, vi } from 'vitest'
import { fetchCryptoById, fetchCryptos } from './criptoServices'

function mockFetchResponse(body: unknown, init: { ok: boolean; status: number }) {
  const fetchMock = vi.fn().mockResolvedValue({
    ok: init.ok,
    status: init.status,
    json: () => Promise.resolve(body),
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

describe('criptoServices', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('devuelve las criptomonedas con la forma que usa la interfaz', async () => {
    const fetchMock = mockFetchResponse(
      {
        bitcoin: { usd: 65000 },
        ethereum: { usd: 3200 },
        solana: { usd: 150 },
      },
      { ok: true, status: 200 },
    )

    const result = await fetchCryptos('usd')

    expect(result).toEqual([
      { id: 'bitcoin', name: 'Bitcoin', symbol: 'btc', price: 65000 },
      { id: 'ethereum', name: 'Ethereum', symbol: 'eth', price: 3200 },
      { id: 'solana', name: 'Solana', symbol: 'sol', price: 150 },
    ])

    const requestedUrl = String(fetchMock.mock.calls[0][0])
    expect(requestedUrl).toContain('ids=bitcoin%2Cethereum%2Csolana')
    expect(requestedUrl).toContain('vs_currencies=usd')
  })

  it('descarta las monedas sin un precio válido', async () => {
    mockFetchResponse(
      { bitcoin: { usd: 65000 }, ethereum: {} },
      { ok: true, status: 200 },
    )

    const result = await fetchCryptos('usd')

    expect(result.map((crypto) => crypto.id)).toEqual(['bitcoin'])
  })

  it('lanza un error comprensible cuando la respuesta tiene ok: false', async () => {
    mockFetchResponse({}, { ok: false, status: 429 })

    await expect(fetchCryptos('usd')).rejects.toThrow(/Error HTTP 429/)
  })

  it('lanza un error comprensible cuando no hay conexión', async () => {
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new TypeError('Failed to fetch')))

    await expect(fetchCryptos('usd')).rejects.toThrow(/No se pudo conectar/)
  })

  it('fetchCryptoById devuelve null para un identificador desconocido sin consultar la API', async () => {
    const fetchMock = mockFetchResponse({}, { ok: true, status: 200 })

    await expect(fetchCryptoById('dogecoin', 'usd')).resolves.toBeNull()
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
