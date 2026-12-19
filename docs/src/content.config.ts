import { defineCollection } from 'astro:content'
import { docsLoader } from '@astrojs/starlight/loaders'
import { docsSchema } from '@astrojs/starlight/schema'
import { z } from 'astro/zod'

export const collections = {
  docs: defineCollection({
    loader: docsLoader(),
    schema: docsSchema({
      extend: z.object({
        // Used for the meta description, llms.txt and the Markdown copies.
        description: z.string(),
        // Overrides the default "<title> | Canopy API Docs" <title>.
        pageTitle: z.string().optional(),
        // Keeps the page out of search engines, the sitemap and llms.txt.
        noindex: z.boolean().optional(),
        // Optional publication/modification dates for JSON-LD; fall back to git history.
        datePublished: z.coerce.date().optional(),
        dateModified: z.coerce.date().optional(),
      }),
    }),
  }),
}
