// @ts-check

import fs from "node:fs";
import path from "node:path";
import { unified } from "@astrojs/markdown-remark";
import mdx from "@astrojs/mdx";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, envField } from "astro/config";
import favicons from "astro-favicons";
import icon from "astro-icon";
import rehypeKatex from "rehype-katex";
import rehypeWrapAll from "rehype-wrap-all";
import remarkMath from "remark-math";
import { loadEnv } from "vite";

const env = loadEnv(process.env.NODE_ENV ?? "development", process.cwd(), "");

const VERCEL_ENV = env.VERCEL_ENV;
let siteUrl = "http://localhost:4321"; // Default for local development
const CUSTOM_DOMAIN = "https://www.andycarlberg.com";

if (VERCEL_ENV === "production") {
  siteUrl = CUSTOM_DOMAIN;
} else if (VERCEL_ENV === "preview") {
  siteUrl = env.VERCEL_URL ? `https://${env.VERCEL_URL}` : siteUrl;
}

const draftsPath = path.resolve("./src/content/drafts");
let resolvedDraftsDir = null;
try {
  if (fs.existsSync(draftsPath)) {
    resolvedDraftsDir = fs.realpathSync.native(draftsPath);
  }
} catch {
  // Ignored if drafts path does not exist or symlink is unresolved
}

export default defineConfig({
  site: siteUrl,
  markdown: {
    processor: unified({
      remarkPlugins: [remarkMath],
      rehypePlugins: [
        rehypeKatex,
        [
          rehypeWrapAll,
          {
            selector: "span.katex-display",
            wrapper: "div.w-full.overflow-x-auto",
          },
        ],
      ],
    }),
  },
  integrations: [
    mdx(),
    sitemap(),
    icon({
      include: {
        lucide: [
          "activity",
          "arrow-left",
          "arrow-right",
          "award",
          "book-open",
          "box",
          "chart-spline",
          "check",
          "chevron-right",
          "clock",
          "code-2",
          "component",
          "dices",
          "external-link",
          "filter",
          "gavel",
          "gauge",
          "heart-pulse",
          "home",
          "iteration-ccw",
          "layers",
          "lightbulb",
          "mail",
          "map",
          "map-pin-off",
          "menu",
          "moon",
          "network",
          "route",
          "rss",
          "search",
          "search-x",
          "server",
          "shield-alert",
          "shield-check",
          "sparkles",
          "sun",
          "tags",
          "timer",
          "trending-up",
          "users",
          "utensils",
          "wrench",
          "x",
          "zap",
        ],
        "simple-icons": ["bluesky", "drupal", "github", "linkedin", "mastodon"],
      },
    }),
    favicons(),
  ],
  vite: {
    plugins: [
      tailwindcss(),
      {
        name: "drafts-relative-import-resolver",
        resolveId(source, importer) {
          if (!importer) return;
          const isDraft =
            (resolvedDraftsDir && importer.startsWith(resolvedDraftsDir)) ||
            importer.startsWith(draftsPath);
          if (isDraft) {
            const [cleanSource] = source.split("?");
            for (const dir of ["components", "assets"]) {
              const prefix = `../../${dir}/`;
              if (cleanSource.startsWith(prefix)) {
                return path.resolve(
                  `./src/${dir}`,
                  cleanSource.slice(prefix.length),
                );
              }
            }
          }
        },
      },
    ],
    server: {
      fs: {
        allow: [
          process.cwd(),
          ...(resolvedDraftsDir ? [resolvedDraftsDir] : []),
        ],
      },
    },
  },
  output: "server",
  adapter: vercel({
    isr: {
      exclude: ["/api/contact", "/.well-known/webfinger", "/contact"],
    },
  }),
  image: {
    layout: "full-width",
    loading: "lazy",
  },
  env: {
    schema: {
      MAILJET_API_KEY: envField.string({
        context: "server",
        access: "secret",
      }),
      MAILJET_SECRET_KEY: envField.string({
        context: "server",
        access: "secret",
      }),
      TO_EMAIL: envField.string({
        context: "server",
        access: "secret",
      }),
      FROM_EMAIL: envField.string({
        context: "server",
        access: "secret",
      }),
      VERCEL_ENV: envField.string({
        context: "server",
        access: "public",
        optional: true,
      }),
    },
  },
});
