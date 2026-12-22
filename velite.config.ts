import { defineConfig, defineCollection, s } from 'velite'
import { getLastCommitDate } from './src/lib/git-utils'

const computedFields = <T extends { slug: string }>(data: T) => ({
    ...data,
    slugAsParams: data.slug.split("/").slice(1).join("/"),
});

const posts = defineCollection({
    name: "Post",
    pattern: "words/**/*.mdx",
    schema: s
    .object({
        slug: s.path(),
        title: s.string().max(99),
        description: s.string().max(999).optional(),
        date: s.isodate(),
        published: s.boolean().default(true),
        body: s.mdx(),
    })
    .transform((data, { meta }) => {
        // meta.path contains the absolute path to the file
        const filePath = meta.path as string;

        // Get last commit date from git
        const lastEdited = getLastCommitDate(filePath);

        return {
            ...computedFields(data),
            lastEdited,
        };
    }),
});

const garden = defineCollection({
  name: "Plant",
  pattern: "garden/**/*.mdx",
  schema: s
      .object({
          slug: s.path(),
          title: s.string().max(99),
          date: s.isodate(),
          published: s.boolean().default(true),
          stage: s.enum(["seed", "sapling", "oak"]).default("seed"),
          door: s.enum(["moon", "arch", "shoji"]).default("moon"),
          // "flip" = opposite of the visitor's theme; or lock it to one.
          world: s.enum(["flip", "light", "dark"]).default("flip"),
          // What the piece shows, for anyone who can't see it. Required.
          description: s.string().max(300),
          // Back to front. depth: 0 = far away, 1 = right at the door.
          layers: s
              .array(s.object({ image: s.image(), depth: s.number().min(0).max(1) }))
              .default([]),
          madeWith: s.array(s.string()).default([]),
          leadsTo: s.array(s.string()).default([]),
          body: s.mdx(),
  })
  .transform(computedFields),
});

export default defineConfig({
    root: "content",
    output: {
        data: ".velite",
        assets: "public/static",
        base: "/static/",
        name: "[name]-[hash:6].[ext]",
        clean: true,
    },
    collections: { posts, garden },
    mdx: {
        rehypePlugins: [],
        remarkPlugins: [],
    }
});
