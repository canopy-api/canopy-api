# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Repository Structure

This is an open-source monorepo for Canopy API containing:

- **docs/**: Astro Starlight documentation website using Markdoc (published to docs.canopyapi.co)
- **examples/**: Working GraphQL integration examples for common setups
  - `next-with-apollo-server/`: Apollo Server integration with schema stitching
  - `next-with-graphql-yoga/`: GraphQL Yoga integration

## Development Commands

### Documentation Site (docs/)
```bash
cd docs
npm install
npm run dev     # Start development server at localhost:4321
npm run build    # Build the static site into dist/
npm run preview  # Serve the built site
npm run indexnow # Submit live sitemap URLs to IndexNow (supports --dry-run)
```

### Example Projects
Each example has similar commands:
```bash
cd examples/next-with-apollo-server  # or next-with-graphql-yoga
npm install
npm run dev     # Start development server
npm run build   # Build for production
npm run start   # Start production server
```

## Architecture Overview

### Documentation Site
- Built with Astro and the Starlight docs theme (static output, built-in search, light/dark themes); runs on Node 26 LTS (pinned in `docs/.nvmrc` and `engines`)
- Content is Markdoc: `.mdoc` files in `src/content/docs/` become routes; each needs `title` and `description` frontmatter and an entry in `src/navigation.json`
- `src/navigation.json` drives the sidebar (via `astro.config.mjs`) and `llms.txt`
- `src/routeData.ts` is a Starlight route middleware that adds the SEO head tags and JSON-LD (helpers in `src/lib/site.js`)
- `markdoc.config.mjs` enables Starlight's Markdoc tags (`{% aside %}`, `{% tabs %}`, ...) and generates heading ids with `@sindresorhus/slugify` to keep existing anchor links stable
- Branding lives in `src/styles/theme.css` (colours, fonts) and `src/components/SiteTitle.astro` (logo)
- `scripts/generate-discovery.mjs` (run before `dev` and `build`) writes `llms.txt`, `llms-full.txt` and per-page `.md` copies into `public/`
- The sitemap (`sitemap-index.xml`, referenced from `robots.txt`) comes from `@astrojs/sitemap` at build time and skips `noindex: true` pages
- IndexNow uses a root key file in `docs/public/<key>.txt` and `scripts/submit-indexnow.mjs`, triggered after Vercel production deployments by `.github/workflows/indexnow.yml`
- Redirects live in `docs/vercel.json`

### GraphQL Examples
Both examples demonstrate connecting to Canopy API's GraphQL endpoint:
- **Apollo Server example**: Uses schema stitching to combine Canopy's remote schema
- **GraphQL Yoga example**: Direct proxy approach with HTTP executor
- Both require API key authentication via `Authorization: Bearer` header
- Canopy endpoint: `https://endpoint.canopyapi.co/` (examples) or `https://graphql.canopyapi.co/` (docs)

### Key Integration Pattern
Examples show how to:
1. Create HTTP executor pointing to Canopy's GraphQL endpoint
2. Add API key authentication in headers
3. Either stitch schemas (Apollo) or proxy requests (Yoga)
4. Expose the combined/proxied schema through Next.js API routes

## Important Notes

- API keys should be replaced from placeholder `CANOPY-API-KEY` in examples
- Documentation uses Markdoc tags and nodes for enhanced content (see `docs/markdoc.config.mjs`)
- Examples are TypeScript-based with Next.js API routes pattern