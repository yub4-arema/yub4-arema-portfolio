// @ts-check
import { defineConfig } from "astro/config";

import sitemap from "@astrojs/sitemap";
import tailwindcss from "@tailwindcss/vite";
import { remarkYoutube } from "./src/lib/youtube";

import cloudflare from "@astrojs/cloudflare";

// https://astro.build/config
export default defineConfig({
  site: "https://yub4-arema.dev",
  integrations: [sitemap()],
  markdown: {
    remarkPlugins: [remarkYoutube],
  },

  vite: {
    plugins: [tailwindcss()],
  },

  adapter: cloudflare(),
});
