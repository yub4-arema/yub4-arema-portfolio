// 公開後も再ビルドなしで記事一覧を最新にするための API (Cloudflare Workers で動く)
import type { APIRoute } from "astro";
import { getAllArticles } from "../../lib/articles";

export const prerender = false;

export const GET: APIRoute = async ({ url, locals }) => {
  // Workers の応答は Cache-Control だけではエッジに残らないので Cache API に入れる。開発サーバーには無いことがある
  const cache = (globalThis.caches as unknown as { default?: Cache } | undefined)?.default;
  const cacheKey = new URL(url.pathname, url).href;

  const cached = await cache?.match(cacheKey);
  if (cached) return cached;

  const response = Response.json(
    { articles: await getAllArticles() },
    {
      headers: {
        "Cache-Control": "public, max-age=0, s-maxage=1800",
        "X-Robots-Tag": "noindex",
      },
    },
  );

  const { ctx } = (locals as { runtime?: { ctx: { waitUntil(p: Promise<unknown>): void } } })
    .runtime ?? { ctx: undefined };
  if (cache) ctx?.waitUntil(cache.put(cacheKey, response.clone()));

  return response;
};
