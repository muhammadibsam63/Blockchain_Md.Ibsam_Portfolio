/** CSS sculpture shown when WebGL is unavailable. No content depends on it. */
export default function StageFallback({ label = 'Titanium Core', compact = false }) {
  return (
    <div className="webgl-fallback" aria-hidden="true">
      <div
        className="webgl-fallback__core"
        style={compact ? { width: 'min(46%, 180px)' } : undefined}
      >
        <div className="webgl-fallback__ring" />
        <div className="webgl-fallback__ring" />
      </div>
      {!compact && <span className="webgl-fallback__note">{label} · static composition</span>}
    </div>
  )
}
