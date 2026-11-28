import { useEffect } from 'react'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import { useEscape, useLockBodyScroll } from '../../hooks/useAsset'
import ProjectVisual from './ProjectVisual'

/**
 * Gallery lightbox. Items are either real images ({ src, alt }) or illustrative
 * previews ({ illustration: true, accent }), which stay clearly labelled.
 */
export default function Lightbox({ items, index, onClose, onIndexChange }) {
  useLockBodyScroll(Boolean(items))
  useEscape(onClose, Boolean(items))

  useEffect(() => {
    if (!items) return undefined
    const onKey = (event) => {
      if (event.key === 'ArrowRight') onIndexChange((index + 1) % items.length)
      if (event.key === 'ArrowLeft') onIndexChange((index - 1 + items.length) % items.length)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [items, index, onIndexChange])

  if (!items) return null
  const item = items[index]
  if (!item) return null

  return (
    <div className="lightbox" role="dialog" aria-modal="true" aria-label="Project visual showcase">
      <div className="lightbox__top">
        <span className="mono">
          {String(index + 1).padStart(2, '0')} / {String(items.length).padStart(2, '0')} — {item.label}
        </span>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Close gallery">
          <X size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="lightbox__stage">
        {item.src ? (
          <img src={item.src} alt={item.alt || item.label} />
        ) : (
          <div style={{ width: 'min(1100px, 100%)', aspectRatio: '16 / 9' }}>
            <ProjectVisual accent={item.accent} seed={index} title={item.label} />
          </div>
        )}
      </div>

      <div className="lightbox__nav">
        <button
          type="button"
          className="btn btn--sm"
          onClick={() => onIndexChange((index - 1 + items.length) % items.length)}
        >
          <ChevronLeft size={14} aria-hidden="true" />
          Previous
        </button>
        <span className="mono" style={{ textAlign: 'center' }}>
          {item.illustration ? 'Illustrative preview — not a screenshot' : 'Project visual'}
        </span>
        <button
          type="button"
          className="btn btn--sm"
          onClick={() => onIndexChange((index + 1) % items.length)}
        >
          Next
          <ChevronRight size={14} aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
