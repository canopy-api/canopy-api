# Canopy API — Real-Time Amazon Product Data API (REST, GraphQL & MCP)

[Canopy API](https://www.canopyapi.co) provides real-time Amazon product data over **REST**, **GraphQL**, and **MCP (Model Context Protocol)** — including product details, search results, pricing, seller offers, reviews, best sellers, deals, categories, stock levels, and sales estimates.

This open-source monorepo contains the official [Canopy API documentation](https://docs.canopyapi.co/) and working integration examples.

[Website](https://www.canopyapi.co) · [Documentation](https://docs.canopyapi.co/) · [REST OpenAPI Spec](https://rest.canopyapi.co/) · [GraphQL Playground](https://graphql.canopyapi.co/) · [MCP Server](https://docs.canopyapi.co/ai/mcp) · [Postman Workspace](https://www.postman.com/rhin-0-s-team/canopy-api-amazon-product-data-api-rest-graphql-mcp/overview) · [Get an API Key](https://www.canopyapi.co/signin?view=sign_up)

---

## What You Can Query

Fetch structured, real-time Amazon data without managing scrapers, proxies, or CAPTCHAs:

- **Product Details** — Look up titles, images, descriptions, ratings, ratings breakdowns, pricing, and variants by ASIN, Amazon URL, or GTIN (UPC, EAN, ISBN).
- **Search & Autocomplete** — Run keyword searches with filters, sorting, and pagination, or fetch Amazon search suggestions.
- **Offers & Buy Box** — Inspect third-party seller offers, pricing, shipping, and Buy Box data.
- **Deals & Best Sellers** — Track current Amazon deals, coupons, and top-selling products by category.
- **Categories, Sellers & Authors** — Browse Amazon's category taxonomy, seller storefronts, and author bibliographies.
- **Stock & Sales Estimates** — Estimate inventory levels alongside weekly, monthly, and annual sales volume.
- **Identifier Conversion** — Convert between ASINs and GTINs (ISBN, UPC, EAN).

---

## Quick Start

1. [Sign up for a Canopy API account](https://www.canopyapi.co/signin?view=sign_up) (or [sign in](https://www.canopyapi.co/signin)) and copy your API key from the [dashboard](https://www.canopyapi.co/dashboard).
2. Authenticate requests with either an `API-KEY: <YOUR_API_KEY>` header or `Authorization: Bearer <YOUR_API_KEY>`.
3. Choose the interface that fits your stack: **REST**, **GraphQL**, or **MCP / AI Agents**.

### REST API

- **Base URL:** `https://rest.canopyapi.co/`
- **Interactive OpenAPI Spec:** [rest.canopyapi.co](https://rest.canopyapi.co/)
- **Guides:** [JavaScript Fetch](https://docs.canopyapi.co/examples/rest-fetch) · [Python](https://docs.canopyapi.co/examples/rest-python) · [Postman](https://docs.canopyapi.co/examples/rest-postman)

```javascript
const response = await fetch(
  'https://rest.canopyapi.co/api/amazon/product?asin=B0B3JBVDYP&domain=US',
  {
    headers: {
      'API-KEY': '<YOUR_API_KEY>',
      'Content-Type': 'application/json',
    },
  }
)

const product = await response.json()
console.log(product)
```

### GraphQL API

- **Endpoint (`POST`):** `https://graphql.canopyapi.co/`
- **Interactive Playground:** [graphql.canopyapi.co](https://graphql.canopyapi.co/)
- **Guides:** [JavaScript Fetch](https://docs.canopyapi.co/examples/fetch) · [Python](https://docs.canopyapi.co/examples/python) · [Apollo Server](https://docs.canopyapi.co/examples/apollo-server) · [GraphQL Yoga](https://docs.canopyapi.co/examples/graphql-yoga) · [Postman](https://docs.canopyapi.co/examples/graphql-postman) · [Hoppscotch](https://docs.canopyapi.co/examples/hoppscotch)

```graphql
query amazonProduct {
  amazonProduct(input: { asin: "B0B3JBVDYP" }) {
    title
    mainImageUrl
    rating
    price {
      display
    }
  }
}
```

### AI Assistants, MCP Server & Agent Skills

Connect Claude, Cursor, and other AI coding agents directly to live Amazon product data:

- **Hosted MCP Server (Streamable HTTP):** Point any remote MCP client at `https://mcp.canopyapi.co/mcp` to access 16 read-only Amazon data tools with OAuth 2.1 or API key authentication. See the [MCP Server documentation](https://docs.canopyapi.co/ai/mcp) or open-source server at [canopy-api/canopy-api-mcp](https://github.com/canopy-api/canopy-api-mcp).
- **Claude Plugin:** Install the [Canopy plugin from the Claude directory](https://claude.ai/directory/canopy) to bundle the MCP server with Amazon product research and pricing skills.
- **Canopy Skills:** Give AI coding agents ready-made API context via [Canopy Skills](https://docs.canopyapi.co/ai/skills):

```bash
npx skills add https://github.com/canopy-api/skills --skill amazon-data
```

- **LLM-Friendly Docs:** Read the full docs index at [`docs.canopyapi.co/llms.txt`](https://docs.canopyapi.co/llms.txt) or [`llms-full.txt`](https://docs.canopyapi.co/llms-full.txt), or append `.md` to any documentation URL for plain Markdown.

---

## Repository Structure

| Path | Description |
| --- | --- |
| [`docs/`](./docs) | Astro + Starlight + Markdoc documentation site published at [docs.canopyapi.co](https://docs.canopyapi.co/). Includes sitemap, structured data, and `llms.txt` / Markdown discovery generators. |
| [`examples/next-with-apollo-server/`](./examples/next-with-apollo-server) | Next.js + Apollo Server integration stitching Canopy's remote GraphQL schema behind an authenticated API route. |
| [`examples/next-with-graphql-yoga/`](./examples/next-with-graphql-yoga) | Next.js + GraphQL Yoga integration proxying Canopy's GraphQL API with server-side API key injection. |

### Running the Docs Locally

Requires Node 26 LTS (see [`docs/.nvmrc`](./docs/.nvmrc)):

```bash
cd docs
npm install
npm run dev    # Start local dev server at http://localhost:4321
npm run build  # Generate llms.txt + Markdown copies and build static site into dist/
```

See [`docs/README.md`](./docs/README.md) for full documentation architecture details.

### Running an Example Project

```bash
cd examples/next-with-apollo-server # or examples/next-with-graphql-yoga
npm install
npm run dev
```

Replace the `CANOPY-API-KEY` placeholder in `pages/api/graphql.ts` with your API key from the [Canopy API dashboard](https://www.canopyapi.co/dashboard).

---

## Recipes & Resources

- [Amazon Search with Refinements Recipe](https://docs.canopyapi.co/recipes/amazon-search) — Search Amazon products, inspect `availableRefinements`, and pass refinements back into follow-up queries over GraphQL and REST.
- [Amazon Coupon Finder Recipe](https://docs.canopyapi.co/recipes/coupon-finder) — Search Amazon products and surface available coupons using the REST API.
- [Postman Workspace](https://www.postman.com/rhin-0-s-team/canopy-api-amazon-product-data-api-rest-graphql-mcp/overview) — Public collections for REST, GraphQL, and MCP.
- [Developer Discounts](https://docs.canopyapi.co/contributing/discounts) — Earn up to $100 off Canopy API for adding a Powered by Canopy badge, sharing a project/tutorial/recipe, or leaving a G2 review.

---

## Contributing & Support

Contributions to the documentation, recipes, and integration examples are welcome:

- **Issues & Feature Requests:** Open a [GitHub Issue](https://github.com/canopy-api/canopy-api/issues).
- **Pull Requests:** See the [Contributing Guide](https://docs.canopyapi.co/contributing/how-to-contribute).
- **Support:** Email [support@canopyapi.co](mailto:support@canopyapi.co) or reach out on [X / Twitter](https://twitter.com/canopyapi) and [LinkedIn](https://www.linkedin.com/company/canopy-api/).
