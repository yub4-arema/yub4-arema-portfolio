// 記事の1行。Article.astro と、/api/articles から作り直すクライアント側の両方で使う
// row の後半は記事一覧の絞り込み。選んだラジオボタンと違うサービスの行を隠す
export const articleRowClass = {
  row: "group block border-b border-ink/10 py-4 [#filter-zenn:checked~section_&:not([data-service='Zenn'_i])]:hidden [#filter-note:checked~section_&:not([data-service='note'_i])]:hidden [#filter-sizume:checked~section_&:not([data-service='Sizu.me'_i])]:hidden",
  title:
    "m-0 text-[1.05rem] font-bold leading-relaxed group-hover:underline group-hover:underline-offset-4",
  meta: "mt-1 mb-0 text-xs text-ink/60 tabular-nums",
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
