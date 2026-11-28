import { useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { attachMagnetic } from '../../animations/interactionAnimations'

/**
 * A normal link or button with a small magnetic lean. Navigation still works
 * through the native element, with or without the effect.
 */
export default function MagneticButton({
  children,
  to,
  href,
  onClick,
  variant = 'primary',
  size,
  icon = true,
  type = 'button',
  disabled,
  className = '',
  ariaLabel,
}) {
  const ref = useRef(null)

  useEffect(() => attachMagnetic(ref.current), [])

  const classes = [
    'btn',
    `btn--${variant}`,
    size === 'sm' ? 'btn--sm' : '',
    'magnetic',
    className,
  ]
    .filter(Boolean)
    .join(' ')

  const content = (
    <>
      <span>{children}</span>
      {icon && <ArrowUpRight size={14} aria-hidden="true" />}
    </>
  )

  if (to) {
    return (
      <Link ref={ref} to={to} className={classes} aria-label={ariaLabel}>
        {content}
      </Link>
    )
  }

  if (href) {
    const external = href.startsWith('http')
    return (
      <a
        ref={ref}
        href={href}
        className={classes}
        aria-label={ariaLabel}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer noopener' : undefined}
      >
        {content}
      </a>
    )
  }

  return (
    <button
      ref={ref}
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={classes}
      aria-label={ariaLabel}
    >
      {content}
    </button>
  )
}
