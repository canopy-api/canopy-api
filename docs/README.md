# Canopy API docs

The documentation site published at [docs.canopyapi.co](https://docs.canopyapi.co), built with [Astro](https://astro.build), its [Starlight](https://starlight.astro.build) docs theme and [Markdoc](https://markdoc.dev).

## Develop

Requires Node 26, the current LTS (`nvm use` picks it up from `.nvmrc`).

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # static site in dist/
npm run preview  # serve the built site
```

## Where things live

- `src/content/docs/` holds the pages, one `.mdoc` file per URL (`examples/python.mdoc` is `/examples/python`). Each needs a `title` and `description` in its frontmatter.
- `src/navigation.json` is the sidebar. A page must be listed here to appear in the sidebar, the sitemap and `llms.txt`.
- `astro.config.mjs` holds the Starlight settings (title, social links, edit links).
- `markdoc.config.mjs` enables Starlight's Markdoc tags, such as `{% aside type="tip" %}`, and keeps heading ids stable.
- `src/routeData.ts` adds the SEO tags and structured data to every page's `<head>`.
- `src/styles/theme.css` and `src/components/SiteTitle.astro` hold the Canopy colours, fonts and logo.
- `scripts/generate-discovery.mjs` runs before `dev` and `build`. It writes `sitemap.xml`, `llms.txt`, `llms-full.txt` and a Markdown copy of every page (`/examples/python.md`) into `public/`.
- `vercel.json` holds the redirects.
