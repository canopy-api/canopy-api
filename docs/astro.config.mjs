import { globSync, readFileSync } from 'node:fs'
import { defineConfig } from 'astro/config'
import markdoc from '@astrojs/markdoc'
import sitemap from '@astrojs/sitemap'
import starlight from '@astrojs/starlight'

// src/navigation.json is the single source for the sidebar and llms.txt (see
// scripts/generate-discovery.mjs).
const navigation = JSON.parse(
  readFileSync(new URL('./src/navigation.json', import.meta.url), 'utf8')
)

const sidebar = navigation.map((section) => ({
  label: section.title,
  items: section.links.map((link) =>
    link.href.startsWith('/')
      ? { label: link.title, slug: link.href === '/' ? 'index' : link.href.slice(1) }
      : { label: link.title, link: link.href }
  ),
}))

// Pages with `noindex: true` in their frontmatter stay out of the sitemap.
const docsDir = new URL('./src/content/docs/', import.meta.url)
const noindexPaths = new Set(
  globSync('**/*.mdoc', { cwd: docsDir })
    .filter((file) =>
      /^---\n[\s\S]*?^noindex:\s*true\s*$[\s\S]*?^---/m.test(
        readFileSync(new URL(file, docsDir), 'utf8')
      )
    )
    .map((file) => '/' + file.replace(/(^|\/)index\.mdoc$|\.mdoc$/, ''))
)

export default defineConfig({
  site: 'https://docs.canopyapi.co',
  // Pages are served without a trailing slash (/examples/python), next to
  // their Markdown copies (/examples/python.md).
  trailingSlash: 'never',
  // Static fallback (a meta-refresh page). vercel.json serves the same
  // redirect as a real 301.
  redirects: {
    '/contributing/affiliate-programs': '/contributing/discounts',
  },
  integrations: [
    // Declared here so Starlight uses it in place of its own unfiltered one.
    // Writes sitemap-index.xml, which robots.txt points to.
    sitemap({
      filter: (page) =>
        !noindexPaths.has(new URL(page).pathname.replace(/(?<=.)\/$/, '')),
    }),
    starlight({
      title: 'Canopy API Docs',
      description:
        'Real-time Amazon product data over REST, GraphQL, and MCP.',
      favicon: '/favicon.ico',
      social: [
        {
          icon: 'github',
          label: 'GitHub',
          href: 'https://github.com/canopy-api/canopy-api',
        },
      ],
      editLink: {
        baseUrl: 'https://github.com/canopy-api/canopy-api/edit/main/docs/',
      },
      sidebar,
      customCss: ['./src/styles/fonts.css', './src/styles/theme.css'],
      components: {
        SiteTitle: './src/components/SiteTitle.astro',
      },
      // Adds the SEO tags and structured data Starlight doesn't emit itself.
      routeMiddleware: './src/routeData.ts',
    }),
    markdoc(),
  ],
})
