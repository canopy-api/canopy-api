import { component, defineMarkdocConfig, nodes } from '@astrojs/markdoc/config'
import starlightMarkdoc from '@astrojs/starlight-markdoc'
import { slugifyWithCounter } from '@sindresorhus/slugify'

// Heading ids are part of the site's public URLs (/ai/mcp#authentication), so
// h2 and h3 keep the slugs the site has always used rather than Astro's
// default ones, which differ for headings like "OAuth 2.1" or "GraphQL".
// Astro creates one `ctx.headingSlugger` per file; it keys the per-file
// duplicate counter here.
const slugifiers = new WeakMap()

function getText(children) {
  let text = ''
  for (const child of children ?? []) {
    text += typeof child === 'string' ? child : getText(child?.children)
  }
  return text
}

const heading = {
  ...nodes.heading,
  // Starlight's heading, which adds the hover anchor link.
  render: component('@astrojs/starlight-markdoc/components', 'Heading'),
  transform(node, config) {
    const { level } = node.attributes
    if (!node.attributes.id && (level === 2 || level === 3)) {
      const key = config.ctx.headingSlugger
      if (!slugifiers.has(key)) slugifiers.set(key, slugifyWithCounter())
      const title = getText(node.transformChildren(config))
      if (title) node.attributes.id = slugifiers.get(key)(title)
    }
    return nodes.heading.transform(node, config)
  },
}

export default defineMarkdocConfig({
  // Starlight's tags ({% aside %}, {% tabs %}, {% card %}, ...) and code blocks.
  extends: [starlightMarkdoc()],
  nodes: { heading },
})
