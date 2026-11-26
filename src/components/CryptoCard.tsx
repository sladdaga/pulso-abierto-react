import { Link } from 'react-router-dom'
import type { Crypto } from '../types/crypto'
import type { Currency } from '../types/api'
import FavoriteButton from './FavoriteButton'
import { formatCurrency } from '../utils/formatCurrency'

interface CryptoCardProps {
  crypto: Crypto
  currency: Currency
}

function CryptoCard({ crypto, currency }: CryptoCardProps) {
  return (
    <article className="crypto-card">
      <div className="crypto-card-header">
        <div>
          <h3 className="crypto-name">{crypto.name}</h3>

          <span className="crypto-ticker">
            {crypto.symbol.toUpperCase()}
          </span>
        </div>

        <span className="brand-icon" aria-hidden="true">
          ₿
        </span>
      </div>

      <p className="crypto-price-label">Precio actual</p>

      <p className="crypto-price">
        {formatCurrency(crypto.price, currency)}
      </p>

      <div className="card-actions">
        <Link
          to={`/criptomonedas/${crypto.id}?currency=${currency}`}
          className="secondary-button"
        >
          Ver detalles
        </Link>

        <FavoriteButton id={crypto.id} name={crypto.name} />
      </div>
    </article>
  )
}

export default CryptoCard