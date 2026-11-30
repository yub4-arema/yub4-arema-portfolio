// YouTube の URL から動画IDを取り出す。動画でなければ undefined
export function youtubeId(url: string): string | undefined {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return undefined;
  }

  const host = u.hostname.replace(/^(www\.|m\.)/, "");
  if (host === "youtu.be") return u.pathname.slice(1) || undefined;
  if (host !== "youtube.com" && host !== "youtube-nocookie.com") return undefined;

  if (u.pathname === "/watch") return u.searchParams.get("v") ?? undefined;
  const m = u.pathname.match(/^\/(?:shorts|embed|live)\/([\w-]+)/);
  return m?.[1];
}

export function youtubeEmbedHtml(id: string, title = "YouTube 動画") {
  return `<div class="video-embed"><iframe src="https://www.youtube-nocookie.com/embed/${id}" title="${title}" loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe></div>`;
}

type MdNode = {
  type: string;
  url?: string;
  value?: string;
  children?: MdNode[];
};

// Markdown で YouTube の URL だけが書かれた段落を、埋め込みプレーヤーに置き換える
export function remarkYoutube() {
  return (tree: MdNode) => {
    const walk = (node: MdNode) => {
      if (!node.children) return;
      node.children = node.children.map((child) => {
        const only = child.type === "paragraph" ? child.children?.[0] : undefined;
        if (only && child.children?.length === 1) {
          const url =
            only.type === "link" ? only.url : only.type === "text" ? only.value?.trim() : undefined;
          const id = url ? youtubeId(url) : undefined;
          if (id) return { type: "html", value: youtubeEmbedHtml(id) };
        }
        walk(child);
        return child;
      });
    };
    walk(tree);
  };
}
