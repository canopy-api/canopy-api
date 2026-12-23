import { defineRouteMiddleware } from '@astrojs/starlight/route-data'

import {
  SITE_NAME,
  SITE_URL,
  SOCIAL_IMAGE,
  SOCIAL_IMAGE_ALT,
  getPageDates,
  getPageJsonLd,
  getSection,
  jsonLdString,
  normalizePath,
  organizationJsonLd,
} from './lib/site.js'

// Starlight builds the <head> for every page; this adjusts it to carry the
// SEO tags the site has always had: custom titles, robots, the Markdown
// alternate, social images and JSON-LD structured data.
export const onRequest = defineRouteMiddleware((context) => {
  const route = context.locals.starlightRoute
  const { head } = route
  const {
    title,
    description,
    pageTitle,
    noindex,
    datePublished,
    dateModified,
    lastUpdated,
  } = route.entry.data
  const isDocsPage = route.id !== '404'

  const path = normalizePath(context.url.pathname)
  const url = `${SITE_URL}${path}`
  const fullTitle = pageTitle || `${title} | ${SITE_NAME}`

  // Replace the tag Starlight already emits, or add it.
  function setMeta(key: 'name' | 'property', value: string, content: string) {
    const existing = head.find(
      (entry) => entry.tag === 'meta' && entry.attrs?.[key] === value
    )
    if (existing) existing.attrs = { ...existing.attrs, content }
    else head.push({ tag: 'meta', attrs: { [key]: value, content } })
  }

  const titleTag = head.find((entry) => entry.tag === 'title')
  if (titleTag) titleTag.content = fullTitle

  setMeta(
    'name',
    'robots',
    noindex || !isDocsPage ? 'noindex, follow' : 'index, follow, max-snippet:-1'
  )
  if (path === '/') {
    // Starlight strips the trailing slash, which leaves the home page's
    // canonical as a bare origin.
    const canonical = head.find(
      (entry) => entry.tag === 'link' && entry.attrs?.rel === 'canonical'
    )
    if (canonical) canonical.attrs = { ...canonical.attrs, href: url }
    setMeta('property', 'og:url', url)
  }
  setMeta('property', 'og:title', fullTitle)
  setMeta('property', 'og:type', path === '/' ? 'website' : 'article')
  setMeta('property', 'og:image', SOCIAL_IMAGE)
  setMeta('property', 'og:image:width', '1200')
  setMeta('property', 'og:image:height', '630')
  setMeta('property', 'og:image:alt', SOCIAL_IMAGE_ALT)
  setMeta('name', 'twitter:card', 'summary_large_image')
  setMeta('name', 'twitter:site', '@canopyapi')
  setMeta('name', 'twitter:title', fullTitle)
  if (description) setMeta('name', 'twitter:description', description)
  setMeta('name', 'twitter:image', SOCIAL_IMAGE)
  setMeta('name', 'twitter:image:alt', SOCIAL_IMAGE_ALT)

  // Same Organization node as www.canopyapi.co, on every page.
  head.push({
    tag: 'script',
    attrs: { type: 'application/ld+json' },
    content: jsonLdString(organizationJsonLd),
  })

  if (!isDocsPage) return

  if (!noindex) {
    // Written by scripts/generate-discovery.mjs.
    head.push({
      tag: 'link',
      attrs: {
        rel: 'alternate',
        type: 'text/markdown',
        href: `${SITE_URL}${path === '/' ? '/index' : path}.md`,
      },
    })
  }

  const pageDates = getPageDates({
    filePath: route.entry.filePath,
    datePublished,
    dateModified,
    lastUpdated: route.lastUpdated ?? lastUpdated,
  })

  head.push({
    tag: 'script',
    attrs: { type: 'application/ld+json' },
    content: jsonLdString(
      getPageJsonLd({
        path,
        url,
        title,
        headline: pageTitle || title,
        description,
        section: getSection(path)?.title,
        datePublished: pageDates.datePublished,
        dateModified: pageDates.dateModified,
      })
    ),
  })
})
