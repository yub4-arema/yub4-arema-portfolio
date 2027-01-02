// 公開後も再ビルドなしで記事一覧を最新にするための API (Cloudflare Workers で動く)
import type { APIRoute } from "astro";
import { getAllArticles } from "../../lib/articles";
import { withEdgeCache } from "../../lib/edgeCache";

export const prerender = false;

export const GET: APIRoute = (context) =>
  withEdgeCache(context, async () =>
    Response.json({ articles: await getAllArticles() }, { headers: { "X-Robots-Tag": "noindex" } }),
  );
