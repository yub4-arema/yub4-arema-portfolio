// 記事の1行。Article.astro と、/api/articles から作り直すクライアント側の両方で使う
export const articleRowClass = {
  row: "group block border-b border-ink/10 py-4",
  title:
    "m-0 text-[1.05rem] font-bold leading-relaxed group-hover:underline group-hover:underline-offset-4",
  meta: "mt-1 mb-0 text-xs text-ink/50 tabular-nums",
};

export type ArticleItem = {
  title: string;
  href: string;
  date?: string;
  service: string;
};

export function articleMeta(service: string, date?: string) {
  return date ? `${service} · ${date}` : service;
}

export function createArticleRow(item: ArticleItem): HTMLAnchorElement {
  const a = document.createElement("a");
  a.className = articleRowClass.row;
  a.href = item.href;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  a.dataset.service = item.service;

  const title = document.createElement("p");
  title.className = articleRowClass.title;
  title.textContent = item.title;

  const meta = document.createElement("p");
  meta.className = articleRowClass.meta;
  meta.textContent = articleMeta(item.service, item.date);

  a.append(title, meta);
  return a;
}
