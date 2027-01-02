// Zenn / note / Sizu.me の記事をまとめた RSS。再ビルドなしで新着が載るように Worker で作る
import type { APIRoute } from "astro";
import { getAllArticles } from "../lib/articles";
import { withEdgeCache } from "../lib/edgeCache";

export const prerender = false;

// XML に書けない制御文字を落としてから、記号を実体参照にする
function escapeXml(text: string): string {
  return text
    .replace(/[^\t\n\r\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export const GET: APIRoute = (context) =>
  withEdgeCache(context, async () => {
    const site = context.site ?? context.url;
    const items = (await getAllArticles()).map(({ title, href, timestamp, service }) =>
      [
        "<item>",
        `<title>${escapeXml(title)}</title>`,
        `<link>${escapeXml(href)}</link>`,
        `<guid>${escapeXml(href)}</guid>`,
        timestamp > 0 ? `<pubDate>${new Date(timestamp).toUTCString()}</pubDate>` : "",
        `<category>${escapeXml(service)}</category>`,
        "</item>",
      ].join(""),
    );

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">',
      "<channel>",
      "<title>湯葉あれまの記事</title>",
      `<link>${new URL("/articles/", site).href}</link>`,
      "<description>湯葉あれま (yub4-arema) が Zenn・note・Sizu.me に書いた記事。</description>",
      "<language>ja</language>",
      `<atom:link href="${new URL("/rss.xml", site).href}" rel="self" type="application/rss+xml" />`,
      ...items,
      "</channel>",
      "</rss>",
    ].join("\n");

    return new Response(xml, {
      headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
    });
  });
