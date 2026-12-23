import { defineCollection } from "astro:content";
import fs from "node:fs/promises";
import { glob } from "astro/loaders";
import { z } from "astro/zod";
import readingTime from "reading-time";

const postsCollection = defineCollection({
  loader: (() => {
    const baseLoader = glob({
      base: "./src/content",
      pattern: import.meta.env.DEV
        ? "{posts,drafts}/**/*.{md,mdx}"
        : "posts/**/*.{md,mdx}",
      generateId: ({ entry }) =>
        entry.replace(/^(posts|drafts)\//, "").replace(/\.[^/.]+$/, ""),
    });

    return {
      ...baseLoader,
      load: async (context) => {
        const { parseData } = context;

        context.parseData = async (entry) => {
          const parsed = await parseData(entry);

          try {
            const content = await fs.readFile(entry.filePath, "utf-8");
            // Inject readTime into the data object
            // @ts-expect-error
            parsed.readTime = readingTime(content).text;
          } catch (e) {
            console.error(`Failed to calculate read time for ${entry.id}:`, e);
          }

          return parsed;
        };

        return baseLoader.load(context);
      },
    };
  })(),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      publishDate: z.coerce.date().default(() => new Date()),
      author: z.string().default("Andy Carlberg"),
      tags: z.array(z.string()).optional(),
      draft: z.boolean().default(false),
      image: image().optional(),
      readTime: z.string().optional(), // Now populated by the loader
    }),
});

const projectsCollection = defineCollection({
  loader: glob({
    base: "./src/content/projects",
    pattern: "**/*.{md,mdx}",
  }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      role: z.string(),
      stewardship: z.string(),
      status: z.enum(["active", "external-oss", "in-progress", "archived"]),
      icon: z.string().optional(),
      logo: image().optional(),
      image: image().optional(),
      imageAlt: z.string().optional(),
      order: z.number(),
      stack: z.array(z.string()),
      repoUrl: z.string().url(),
      liveUrl: z.string().url().optional(),
      relatedPosts: z.array(z.string()).optional(),
      draft: z.boolean().default(false),
    }),
});

export const collections = {
  posts: postsCollection,
  projects: projectsCollection,
};
