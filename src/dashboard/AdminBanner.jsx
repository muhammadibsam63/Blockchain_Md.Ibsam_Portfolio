import { AlertTriangle, Database, HardDrive } from 'lucide-react'
import { usePortfolio } from '../context/PortfolioContext'

/**
 * States the real storage situation instead of a generic disclaimer:
 * MongoDB when the API answers, the bundled/local cache when it does not.
 */
export default function AdminBanner({ children }) {
  const { isServer, serverStatus, serverMessage, apiError, needsSeeding } = usePortfolio()

  if (children) {
    return (
      <div className="panel admin-banner">
        <Database size={14} aria-hidden="true" style={{ marginTop: 2, flex: 'none' }} />
        <p>{children}</p>
      </div>
    )
  }

  if (serverStatus === 'checking') {
    return (
      <div className="panel admin-banner">
        <Database size={14} aria-hidden="true" style={{ marginTop: 2, flex: 'none' }} />
        <p>Connecting to the content API…</p>
      </div>
    )
  }

  if (!isServer) {
    return (
      <div className="panel admin-banner admin-banner--warn">
        <HardDrive size={14} aria-hidden="true" style={{ marginTop: 2, flex: 'none' }} />
        <p>
          <strong>The API is offline, so edits are saved in this browser only.</strong>{' '}
          {serverMessage || 'Start the backend and this banner disappears.'}
        </p>
      </div>
    )
  }

  return (
    <div className="panel admin-banner">
      <Database size={14} aria-hidden="true" style={{ marginTop: 2, flex: 'none' }} />
      <p>
        <strong>Connected to MongoDB.</strong> Changes publish to the live site as soon as they are
        saved — no rebuild required.
        {needsSeeding && (
          <>
            {' '}
            The database is still empty: import the bundled content from{' '}
            <a href="#publish-bundle" style={{ color: 'var(--accent)' }}>
              Settings → Content
            </a>
            .
          </>
        )}
        {apiError && (
          <span className="admin-banner__error">
            <AlertTriangle size={12} aria-hidden="true" /> {apiError}
          </span>
        )}
      </p>
    </div>
  )
}
