import { spawnSync } from 'node:child_process'
import { statSync } from 'node:fs'
import { basename, dirname, resolve } from 'node:path'

import navigation from '../navigation.json'

export { navigation }

export const SITE_URL = 'https://docs.canopyapi.co'
export const SITE_NAME = 'Canopy API Docs'
export const SOCIAL_IMAGE = `${SITE_URL}/og.png`
export const SOCIAL_IMAGE_ALT =
  'Canopy API: real-time Amazon product data in one API call'
const LOGO_IMAGE = 'https://www.canopyapi.co/logo-dt.png'
// Shared with www.canopyapi.co, so crawlers tie the docs to the main site's
// entity.
export const ORGANIZATION_ID = 'https://www.canopyapi.co/#organization'

const gitDatesCache = new Map()

function toIsoDate(value) {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime())
      ? undefined
      : value.toISOString().replace(/\.\d{3}Z$/, 'Z')
  }
  if (typeof value === 'string' && value.trim()) {
    const parsed = new Date(value.trim())
    return Number.isNaN(parsed.getTime())
      ? undefined
      : parsed.toISOString().replace(/\.\d{3}Z$/, 'Z')
  }
  return undefined
}

function getGitDates(filePath) {
  if (!filePath) return {}
  if (gitDatesCache.has(filePath)) return gitDatesCache.get(filePath)

  const absPath = resolve(process.cwd(), filePath)
  let dates = {}

  try {
    const result = spawnSync(
      'git',
      ['log', '--follow', '--format=%aI', '--', basename(absPath)],
      { cwd: dirname(absPath), encoding: 'utf8' }
    )
    if (!result.error && result.status === 0) {
      const lines = result.stdout
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
      if (lines.length > 0) {
        dates = {
          modified: toIsoDate(lines[0]),
          published: toIsoDate(lines[lines.length - 1]),
        }
      }
    }
  } catch {
    // Ignore git failures (e.g. environments without git installed).
  }

  if (!dates.modified) {
    try {
      const mtime = toIsoDate(statSync(absPath).mtime)
      if (mtime)
        dates = { published: dates.published ?? mtime, modified: mtime }
    } catch {
      // Ignore missing files.
    }
  }

  gitDatesCache.set(filePath, dates)
  return dates
}

// Resolve ISO 8601 datePublished and dateModified from frontmatter first, then
// git history, falling back to file mtime when git history is unavailable.
export function getPageDates({
  filePath,
  datePublished,
  dateModified,
  lastUpdated,
} = {}) {
  const fmPublished = toIsoDate(datePublished)
  const fmModified =
    toIsoDate(dateModified) ??
    (lastUpdated instanceof Date ? toIsoDate(lastUpdated) : undefined)

  const gitDates = !fmPublished || !fmModified ? getGitDates(filePath) : {}

  const published = fmPublished ?? gitDates.published ?? gitDates.modified
  let modified = fmModified ?? gitDates.modified ?? published

  if (published && modified && Date.parse(modified) < Date.parse(published)) {
    modified = published
  }

  return {
    datePublished: published,
    dateModified: modified,
  }
}

// Navigation hrefs and canonical URLs have no trailing slash; the request
// path may.
export function normalizePath(pathname) {
  return pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname
}

export function getSection(path) {
  return navigation.find((section) =>
    section.links.some((link) => link.href === path)
  )
}

// Serialise for a <script type="application/ld+json"> without letting the
// content close the tag.
export function jsonLdString(data) {
  return JSON.stringify(data).replace(/</g, '\\u003c')
}

export const organizationJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': ORGANIZATION_ID,
  name: 'Canopy API',
  url: 'https://www.canopyapi.co',
  logo: {
    '@type': 'ImageObject',
    url: LOGO_IMAGE,
    width: 720,
    height: 200,
  },
  image: LOGO_IMAGE,
  description:
    'Canopy API provides real-time Amazon product data over REST, GraphQL, and MCP: search, pricing, reviews, best sellers, deals, and category data.',
  email: 'support@canopyapi.co',
  contactPoint: {
    '@type': 'ContactPoint',
    contactType: 'customer support',
    email: 'support@canopyapi.co',
    url: 'https://www.canopyapi.co',
  },
  sameAs: [
    'https://github.com/canopy-api',
    'https://www.linkedin.com/company/canopy-api/',
    'https://twitter.com/canopyapi',
  ],
}

// Per-page structured data: a WebPage with its breadcrumb trail and a
// TechArticle referencing it, all tied to the site-wide Organization node.
export function getPageJsonLd({
  path,
  url,
  title,
  headline,
  description,
  section,
  datePublished,
  dateModified,
}) {
  let website = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    publisher: { '@id': ORGANIZATION_ID },
    inLanguage: 'en',
  }
  let webpage = {
    '@type': 'WebPage',
    '@id': `${url}#webpage`,
    url,
    name: title,
    ...(description && { description }),
    isPartOf: { '@id': website['@id'] },
    breadcrumb: { '@id': `${url}#breadcrumb` },
    inLanguage: 'en',
  }
  let article = {
    '@type': 'TechArticle',
    '@id': `${url}#article`,
    headline,
    name: title,
    ...(description && { description }),
    ...(section && { articleSection: section }),
    url,
    mainEntityOfPage: { '@id': webpage['@id'] },
    isPartOf: { '@id': website['@id'] },
    ...(datePublished && { datePublished }),
    ...(dateModified && { dateModified }),
    about: {
      '@type': 'WebAPI',
      name: 'Canopy API',
      description: 'Real-time Amazon product data over REST, GraphQL, and MCP.',
      url: 'https://www.canopyapi.co',
      documentation: `${SITE_URL}/`,
      provider: { '@id': ORGANIZATION_ID },
    },
    author: { '@id': ORGANIZATION_ID },
    publisher: { '@id': ORGANIZATION_ID },
    image: SOCIAL_IMAGE,
    inLanguage: 'en',
    isAccessibleForFree: true,
  }
  let breadcrumbs = {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Docs', item: `${SITE_URL}/` },
      ...(path === '/'
        ? []
        : [{ '@type': 'ListItem', position: 2, name: title, item: url }]),
    ],
  }
  return {
    '@context': 'https://schema.org',
    '@graph': [website, webpage, article, breadcrumbs],
  }
}
