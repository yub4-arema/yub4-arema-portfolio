# yub4-arema Portfolio

湯葉あれま (`@yub4-arema`) の個人ポートフォリオサイトです。Astro + Tailwind CSS v4 で構築し、Cloudflare Workers にデプロイしています。

## 技術スタック

- **Framework:** Astro 5
- **Styling:** Tailwind CSS v4
- **Linter / Formatter:** oxlint / oxfmt
- **Toolchain:** [proto](https://moonrepo.dev/proto) (`.prototools` で Node.js / pnpm のバージョンを管理)
- **Hosting:** Cloudflare Workers (`src/pages/api/articles.ts` は Worker で動作)

## コマンド

```sh
pnpm install      # 依存パッケージのインストール
pnpm dev          # 開発サーバーを起動 (localhost:4321)
pnpm build        # 本番ビルド (dist/ に出力)
pnpm preview      # ビルド結果のローカルプレビュー
pnpm lint         # oxlint による静的チェック (--deny-warnings)
pnpm fmt          # oxfmt でコードを整形
pnpm fmt:check    # フォーマット済みか確認
```

## 構成

```text
src/
  pages/
    index.astro             トップページ
    articles/index.astro    記事一覧ページ (サービス別フィルタ対応)
    works/[slug].astro      作品の詳細ページ
    404.astro               404 ページ
    api/articles.ts         公開後の記事一覧を最新化する API
  layouts/Layout.astro      共通の <head> (title・canonical・OGP・JSON-LD)
  components/               各セクションのコンポーネント
  content/                  Markdown ベースのコンテンツ (スキーマ: src/content.config.ts)
    profile.md              プロフィール (frontmatter: Hero/フッター、本文は未使用)
    sns.md                  自分の SNS (Hero のアイコンとフッター)
    links/*.yml             ほかの人の個人サイト (1人 = 1ファイル)
    timeline.md             経歴 (date 昇順)
    works/*.md              作品 (1作品 = 1ファイル)
    favorites/*.md          好きなもの (1分類 = 1ファイル)
  lib/
    content.ts              profile / sns / links / timeline の取得ヘルパー
    articles.ts             Zenn / note / Sizu.me の RSS 取得
    articleRow.ts           記事行の描画共通モジュール
    youtube.ts              YouTube URL 解析・Markdown 埋め込みプラグイン
  styles/global.css         Tailwind @theme と Markdown 用スタイル
public/                     静的アセット (アイコン・画像・robots.txt など)
wrangler.jsonc              Cloudflare Workers の設定
```

## コンテンツの更新

サイトの表示内容はすべて `src/content/` 配下の Markdown ファイルで管理しています。

- **プロフィール:** `src/content/profile.md` の frontmatter を編集します
- **SNS:** `src/content/sns.md` の `items` に追加・編集します (`icon` 省略時はフッターのみ表示)
- **Links:** `src/content/links/_template.yml` をコピーして `<名前>.yml` を作ります (1人1ファイル。ファイル名の順に並びます)。ほかの人からは PR で受け付けます ([Links の追加を受け付ける](#links-の追加を受け付ける))
- **作品 (Works):** `src/content/works/_template.md` をコピーして `<slug>.md` を作ります (`/works/<slug>` が自動生成され、本文中の YouTube URL 行は自動埋め込みされます)
- **好きなもの:** `src/content/favorites/<分類>.md` を追加・編集します (`display` で `covers` / `list` / `gallery` を指定)
- **経歴 (Timeline):** `src/content/timeline.md` の `items` に追加・編集します (`date` の昇順で表示)

## Links の追加を受け付ける

Links の下に「相互リンク → GitHub PR or Twitter」と出しています (`src/components/Links.astro`)。GitHub PR は、`src/content/links/_template.yml` の中身が入った新規ファイル作成画面に飛びます (権限がない人は fork して PR を作る流れになります)。Twitter は `src/content/sns.md` の X のリンクで、届いた依頼は手でファイルを足します。
