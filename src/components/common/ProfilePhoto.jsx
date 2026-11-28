import { useEffect, useState } from 'react'
import { useAssetUrl } from '../../hooks/useAsset'
import { usePortfolio } from '../../context/PortfolioContext'
import siteConfig from '../../config/siteConfig'

/**
 * The original portrait. Never substitutes another person's photograph: if the
 * file is not present the frame stays as an empty metallic plate.
 */
export default function ProfilePhoto({
  className = '',
  label = 'Muhammad Ibsam',
  showLabel = true,
  eager = false,
}) {
  const { profile } = usePortfolio()
  const [failed, setFailed] = useState(false)
  const source = profile.photo || '/images/ibsam-profile.jpg'
  const { url, error } = useAssetUrl(source)

  useEffect(() => {
    setFailed(false)
  }, [source])

  const ready = Boolean(url) && !failed && !error

  return (
    <div className={`portrait-frame ${ready ? 'is-ready' : 'is-empty'} ${className}`.trim()}>
      {ready && (
        <img
          src={url}
          alt={`${siteConfig.name} — ${siteConfig.role}`}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onError={() => setFailed(true)}
        />
      )}
      {showLabel && <span className="portrait-frame__label">{label}</span>}
    </div>
  )
}
