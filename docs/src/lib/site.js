import navigation from '../navigation.json'

export { navigation }

export const SITE_URL = 'https://docs.canopyapi.co'
export const SITE_NAME = 'Canopy API Docs'
export const SOCIAL_IMAGE = 'https://www.canopyapi.co/logo-dt.png'
// Shared with www.canopyapi.co, so crawlers tie the docs to the main site's
// entity.
export const ORGANIZATION_ID = 'https://www.canopyapi.co/#organization'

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
    url: SOCIAL_IMAGE,
    width: 720,
    height: 200,
  },
  image: SOCIAL_IMAGE,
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

// Per-page structured data: a TechArticle plus its breadcrumb trail, both tied
// to the site-wide Organization node.
export function getPageJsonLd({ path, url, title, headline, description, section }) {
  let website = {
    '@type': 'WebSite',
    '@id': `${SITE_URL}/#website`,
    url: `${SITE_URL}/`,
    name: SITE_NAME,
    publisher: { '@id': ORGANIZATION_ID },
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
    mainEntityOfPage: url,
    isPartOf: { '@id': website['@id'] },
    breadcrumb: { '@id': `${url}#breadcrumb` },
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
    '@graph': [website, article, breadcrumbs],
  }
}
