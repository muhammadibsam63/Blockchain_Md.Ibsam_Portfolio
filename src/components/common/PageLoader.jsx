export default function PageLoader({ label = 'Loading' }) {
  return (
    <div
      style={{
        minHeight: '60svh',
        display: 'grid',
        placeItems: 'center',
        gap: 14,
      }}
      role="status"
      aria-live="polite"
    >
      <div style={{ display: 'grid', gap: 12, justifyItems: 'center' }}>
        <span
          style={{
            width: 34,
            height: 34,
            border: '1px solid rgba(174,187,200,0.25)',
            borderTopColor: 'var(--arctic)',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
          }}
        />
        <span className="mono">{label}</span>
      </div>
      <style>{'@keyframes spin { to { transform: rotate(360deg); } }'}</style>
    </div>
  )
}
