// Worker で作る応答をエッジに30分残す。API と RSS で共有
import type { APIContext } from "astro";

export async function withEdgeCache(
  { url, locals }: APIContext,
  create: () => Promise<Response>,
): Promise<Response> {
  // Workers の応答は Cache-Control だけではエッジに残らないので Cache API に入れる。開発サーバーには無いことがある
  const cache = (globalThis.caches as unknown as { default?: Cache } | undefined)?.default;
  const cacheKey = new URL(url.pathname, url).href;

  const cached = await cache?.match(cacheKey);
  if (cached) return cached;

  const response = await create();
  response.headers.set("Cache-Control", "public, max-age=0, s-maxage=1800");

  const { ctx } = (locals as { runtime?: { ctx: { waitUntil(p: Promise<unknown>): void } } })
    .runtime ?? { ctx: undefined };
  if (cache) ctx?.waitUntil(cache.put(cacheKey, response.clone()));

  return response;
}
