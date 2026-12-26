// 1. Import utilities from `astro:content`
import { defineCollection } from "astro:content";

// 2. Import loader(s)
import { glob } from "astro/loaders";

// 3. Import Zod
import { z } from "astro/zod";

// 4. Define a `loader` and `schema` for each collection
const posts = defineCollection({
  loader: glob({ base: "./src/content/posts/", pattern: "**/*.md" }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    tags: z.array(z.string()),
    datePublished: z.coerce.date(),
  }),
});

// 5. Export a single `collections` object to register your collection(s)
export const collections = { posts };
