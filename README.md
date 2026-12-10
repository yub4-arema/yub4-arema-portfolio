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
    links.md                ほかの人の個人サイト (Links)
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
- **Links:** `src/content/links.md` の `items` に追加・編集します (`items` が空でも見出しと相互リンクの案内は出ます)。issue や PR からも追加できます ([Links の追加を受け付ける](#links-の追加を受け付ける))
- **作品 (Works):** `src/content/works/_template.md` をコピーして `<slug>.md` を作ります (`/works/<slug>` が自動生成され、本文中の YouTube URL 行は自動埋め込みされます)
- **好きなもの:** `src/content/favorites/<分類>.md` を追加・編集します (`display` で `covers` / `list` / `gallery` を指定)
- **経歴 (Timeline):** `src/content/timeline.md` の `items` に追加・編集します (`date` の昇順で表示)

## Links の追加を受け付ける

トップ最下部の Links (`src/content/links.md`) には、issue か PR でサイトを足せます。どちらも main にマージされるとサイトに出ます。Links の下には「相互リンク歓迎です。GitHub の issue から追加を頼めます。」と出し、issue フォームを直接開くリンクを置いています (`src/components/Links.astro`)。

### issue から

1. [New issue](https://github.com/yub4-arema/yub4-arema-portfolio/issues/new/choose) で「Links にサイトを追加」を選び、サイト名・URL・一言紹介を書いて送ります
2. Actions (`.github/workflows/add-link.yml`) が `links.md` に1件足す PR を `add-link/issue-<番号>` ブランチで作り、issue に PR の URL をコメントします
3. 内容を直したいときは issue を編集します。PR が main の `links.md` から作り直されます
4. 入力に不備があるとき (URL が http(s) でない、すでに載っている、文字数が多いなど) は、理由を issue にコメントします

- 名前は40文字、一言紹介は60文字まで。アイコン画像はフォームでは付けられないので、必要なら PR で足します
- `links.md` を書き換えるのは `.github/scripts/add-link.mjs` です。`items` の中の `# 例:` コメントの直前に足すので、このコメントを消すと frontmatter の末尾に足されます
- Actions が作った PR では CI が自動で動きません (GitHub の仕様)。CI を動かしたいときは PR を一度閉じて開き直します
- Actions が PR を作るには、リポジトリの Settings → Actions → General で「Allow GitHub Actions to create and approve pull requests」をオンにしておく必要があります

### PR から

`src/content/links.md` の `items` に1件足して PR を出します。

```yaml
- name: サイト名
  href: https://example.com/
  description: 一言紹介 # 省略するとドメインが出る
  image: /photos/friends/xxx.png # 省略すると頭文字が出る。画像は public/photos/friends/ に置く
```

PR では CI (`pnpm lint`・`pnpm fmt:check`・`pnpm build`) が動き、`href` が URL でないなどスキーマに合わないとビルドで落ちます。
