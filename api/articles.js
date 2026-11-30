// Vercel Serverless Function: /api/articles
// デプロイ後も再ビルドなしでZenn / note / Sizu.meの最新RSSを自動取得・Edgeキャッシュします。

const FEED_SOURCES = [
  { service: "Zenn", url: "https://zenn.dev/yub4_arema/feed" },
  { service: "note", url: "https://note.com/yub4_arema/rss" },
  { service: "Sizu.me", url: "https://sizu.me/yub4_arema/rss" },
];

const PINNED_ARTICLES = [
  {
    title: "初学者のためのReactによるToDoアプリ作成手順",
    href: "https://zenn.dev/team411/articles/c44fb18bfe22c2",
    publishedAt: "2025-12-05T00:00:00+09:00",
    service: "Zenn",
  },
];

const OFFLINE_FALLBACK_BY_SERVICE = {
  Zenn: [],
  note: [
    {
      title: "Zen Browserって知ってる？",
      href: "https://note.com/yub4_arema/n/n57cb542b28ac",
      publishedAt: "2025-12-08T00:00:00+09:00",
      service: "note",
    },
  ],
  "Sizu.me": [
    {
      title: "Google AI Pro <<<< Claude 無料（20260223現在）",
      href: "https://sizu.me/yub4_arema/posts/s6uft646nu3h",
      publishedAt: "2026-02-23T00:00:00+09:00",
      service: "Sizu.me",
    },
  ],
};

function decodeXmlEntities(raw) {
  const withoutCdata = raw
    .replace(/^<!\[CDATA\[([\s\S]*?)\]\]>$/i, "$1")
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/gi, "$1")
    .trim();

  return withoutCdata
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16))
    )
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(parseInt(dec, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&amp;/g, "&");
}

function extractTagText(block, tagNames) {
  for (const tag of tagNames) {
    const escaped = tag.replace(":", "\\:");
    const regex = new RegExp(
      `<${escaped}(?:\\s[^>]*)?>([\\s\\S]*?)<\\/${escaped}>`,
      "i"
    );
    const match = block.match(regex);
    if (match?.[1]) {
      return decodeXmlEntities(match[1]);
    }
  }
  return "";
}

function extractLink(block) {
  const textLink = extractTagText(block, ["link"]);
  if (textLink && /^https?:\/\//i.test(textLink)) {
    return textLink.trim();
  }
  const alternateMatch =
    block.match(/<link[^>]+rel=["']alternate["'][^>]+href=["']([^"']+)["']/i) ??
    block.match(/<link[^>]+href=["']([^"']+)["']/i);
  if (alternateMatch?.[1]) {
    return decodeXmlEntities(alternateMatch[1]).trim();
  }
  const guidText = extractTagText(block, ["guid", "id"]);
  if (guidText && /^https?:\/\//i.test(guidText)) {
    return guidText.trim();
  }
  return "";
}

function formatArticleDate(dateInput) {
  const jst = new Date(dateInput.getTime() + 9 * 60 * 60 * 1000);
  const year = jst.getUTCFullYear();
  const month = String(jst.getUTCMonth() + 1).padStart(2, "0");
  const day = String(jst.getUTCDate()).padStart(2, "0");
  return `${year}.${month}.${day}`;
}

function normalizeUrl(url) {
  try {
    const parsed = new URL(url.trim());
    parsed.hash = "";
    parsed.search = "";
    return `${parsed.origin}${parsed.pathname.replace(/\/+$/, "")}`;
  } catch {
    return url.trim().replace(/\/+$/, "");
  }
}

function parseFeedXml(xml, service) {
  const items = [];
  const itemMatches = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [];
  const entryMatches =
    xml.match(/<entry(?:\s[^>]*)?>[\s\S]*?<\/entry>/gi) ?? [];
  const blocks = itemMatches.length > 0 ? itemMatches : entryMatches;

  for (const block of blocks) {
    const title = extractTagText(block, ["title"]);
    const href = extractLink(block);
    const rawDate = extractTagText(block, [
      "pubDate",
      "dc:date",
      "published",
      "updated",
    ]);

    if (!title || !href) continue;

    const parsedDate = rawDate ? new Date(rawDate) : new Date(0);
    const validDate = Number.isNaN(parsedDate.getTime())
      ? new Date(0)
      : parsedDate;

    items.push({
      title,
      href,
      date: validDate.getTime() > 0 ? formatArticleDate(validDate) : "",
      publishedAt: validDate.toISOString(),
      timestamp: validDate.getTime(),
      service,
    });
  }
  return items;
}

export default async function handler(_req, res) {
  const map = new Map();

  for (const item of PINNED_ARTICLES) {
    const d = new Date(item.publishedAt);
    map.set(normalizeUrl(item.href), {
      title: item.title,
      href: item.href,
      date: formatArticleDate(d),
      publishedAt: d.toISOString(),
      timestamp: d.getTime(),
      service: item.service,
    });
  }

  const settled = await Promise.allSettled(
    FEED_SOURCES.map(async (source) => {
      const response = await fetch(source.url, {
        headers: {
          Accept:
            "application/rss+xml, application/atom+xml, application/xml, text/xml;q=0.9, */*;q=0.8",
          "User-Agent": "yub4-arema-portfolio/1.0",
        },
        signal: AbortSignal.timeout(6000),
      });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const xml = await response.text();
      return parseFeedXml(xml, source.service);
    })
  );

  settled.forEach((result, index) => {
    const service = FEED_SOURCES[index].service;
    if (result.status === "fulfilled") {
      for (const article of result.value) {
        map.set(normalizeUrl(article.href), article);
      }
    } else {
      for (const fallback of OFFLINE_FALLBACK_BY_SERVICE[service] ?? []) {
        const d = new Date(fallback.publishedAt);
        const key = normalizeUrl(fallback.href);
        if (!map.has(key)) {
          map.set(key, {
            title: fallback.title,
            href: fallback.href,
            date: formatArticleDate(d),
            publishedAt: d.toISOString(),
            timestamp: d.getTime(),
            service: fallback.service,
          });
        }
      }
    }
  });

  const articles = Array.from(map.values()).sort(
    (a, b) => b.timestamp - a.timestamp
  );

  res.setHeader(
    "Cache-Control",
    "public, s-maxage=1800, stale-while-revalidate=86400"
  );
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(200).json({ articles });
}
