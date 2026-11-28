import { useId, useState } from 'react'
import { ImageOff } from 'lucide-react'

/**
 * A real screenshot of the live project site, presented in a fixed 16:10 frame.
 * If a project has no verified capture, this renders an explicit missing state
 * instead of an illustration that could be mistaken for the product.
 */
export default function ProjectShot({
  project,
  src,
  alt,
  priority = false,
  className = '',
  sizes = '(max-width: 720px) 100vw, 50vw',
  caption,
}) {
  const [failed, setFailed] = useState(false)
  const source = src || project?.thumbnail
  const description =
    alt || project?.thumbnailAlt || `${project?.title || 'Project'} live website screenshot`

  if (!source || failed) {
    return (
      <div className={`shot shot--missing ${className}`} role="img" aria-label={`${description} — unavailable`}>
        <ImageOff size={18} aria-hidden="true" />
        <strong>Screenshot not captured</strong>
        <span>
          {project?.liveUrl
            ? 'This project has a live URL but no verified capture yet. Open the live demo to view it.'
            : 'No live deployment address is recorded for this reference.'}
        </span>
      </div>
    )
  }

  return (
    <figure className={`shot ${className}`}>
      <img
        src={source}
        alt={description}
        width="1280"
        height="800"
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        fetchPriority={priority ? 'high' : 'auto'}
        sizes={sizes}
        onError={() => setFailed(true)}
      />
      {caption ? <figcaption className="shot__caption">{caption}</figcaption> : null}
    </figure>
  )
}
