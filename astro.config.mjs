// @ts-check
import { defineConfig } from "astro/config";

import tailwindcss from "@tailwindcss/vite";
import { remarkYoutube } from "./src/lib/youtube";

// https://astro.build/config
export default defineConfig({
  markdown: {
    remarkPlugins: [remarkYoutube],
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
