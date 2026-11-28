import { useEffect } from 'react'
import siteConfig from '../../config/siteConfig'
import { usePortfolio } from '../../context/PortfolioContext'

function upsertMeta(attr, key, content) {
  if (!content) return
  let element = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute(attr, key)
    document.head.appendChild(element)
  }
  element.setAttribute('content', content)
}

function upsertLink(rel, href) {
  if (!href) return
  let element = document.head.querySelector(`link[rel="${rel}"]`)
  if (!element) {
    element = document.createElement('link')
    element.setAttribute('rel', rel)
    document.head.appendChild(element)
  }
  element.setAttribute('href', href)
}

/**
 * Route-level document head. A tiny native implementation keeps dependency
 * weight down; it sets the same tags react-helmet-async would.
 */
export default function Seo({
  title,
  description,
  path = '/',
  image = '/images/ibsam-profile.jpg',
  type = 'website',
  noindex = false,
}) {
  const { settings } = usePortfolio()
  const siteTitle = settings.siteTitle || siteConfig.meta.defaultTitle
  const siteDescription = settings.siteDescription || siteConfig.meta.description
  const fullTitle = title ? `${title} — IBSAM®` : siteTitle
  const desc = description || siteDescription
  const url = `${siteConfig.meta.url}${path}`

  useEffect(() => {
    document.title = fullTitle
    upsertMeta('name', 'description', desc)
    upsertMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow')
    upsertMeta('property', 'og:title', fullTitle)
    upsertMeta('property', 'og:description', desc)
    upsertMeta('property', 'og:type', type)
    upsertMeta('property', 'og:url', url)
    upsertMeta('property', 'og:image', image)
    upsertMeta('property', 'og:site_name', 'IBSAM®')
    upsertMeta('name', 'twitter:card', 'summary_large_image')
    upsertMeta('name', 'twitter:title', fullTitle)
    upsertMeta('name', 'twitter:description', desc)
    upsertMeta('name', 'twitter:image', image)
    upsertMeta('name', 'theme-color', siteConfig.meta.themeColor)
    upsertLink('canonical', url)
  }, [fullTitle, desc, url, image, type, noindex])

  return null
}
