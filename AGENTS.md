# AGENTS.md

湯葉あれま (yub4-arema) の個人ポートフォリオサイト。Astro + Tailwind CSS v4 で作り、Cloudflare Workers にデプロイしている (設定は `wrangler.jsonc`)。

## コマンド

Node と pnpm のバージョンは `.prototools` で proto が管理する。npm / npx / yarn は使わない。

```sh
pnpm install          # 依存の追加は pnpm add / pnpm add -D
pnpm dev              # 開発サーバー
pnpm build            # 本番ビルド (dist/)
pnpm preview          # ビルドして wrangler dev で確認
pnpm lint             # oxlint。警告が1つでも出たら失敗
pnpm fmt              # oxfmt で整形
pnpm fmt:check        # 整形済みか確認
```

変更したら `pnpm lint`・`pnpm fmt:check`・`pnpm build` を通す。CI (`.github/workflows/ci.yml`) もこの3つを実行する。

- oxfmt は `.astro` を整形しない。`.astro` は周りのコードの書き方に合わせる
- oxlint は `.astro` の中のスクリプトも見る
- pnpm は公開直後のパッケージを入れないので、最新版を `@x.y.z` で指定しない。指定すると `pnpm-workspace.yaml` に除外リストが大量に追加される

## 構成

```
src/
  pages/
    index.astro             トップ。Hero → Works → Articles → 好きなもの → Timeline → Links
    articles/index.astro    記事一覧 (サービスで絞り込み)
    404.astro               404 ページ (noindex)
    works/[slug].astro      作品の解説ページ
    api/articles.ts         公開後も記事一覧を最新にする API (Worker で実行。30分キャッシュ)
    rss.xml.ts              全サービスの記事をまとめた RSS (同上)
  components/               各セクションの部品
  content/                  Markdown ベースのコンテンツ (スキーマは src/content.config.ts)
    profile.md              プロフィール (frontmatter: Hero の名前・肩書・所属、フッター)
    sns.md                  自分の SNS。Hero のアイコンとフッターで共有
    links/*.yml             ほかの人の個人サイト1人 = 1ファイル (トップ最下部の Links)
    timeline.md             経歴 (date の昇順で並ぶ)
    works/*.md              作品1つ = 1ファイル
    favorites/*.md          好きなものの分類1つ = 1ファイル (漫画・音楽など)
  lib/
    content.ts              profile / sns / links / timeline の取得ヘルパー
    articles.ts             Zenn / note / Sizu.me の RSS をビルド時に取得
    edgeCache.ts            Worker の応答を30分キャッシュする。API と RSS で共有
    anilist.ts              AniList から漫画の表紙をビルド時に取得 (失敗してもビルドは止めない)
    articleRow.ts           記事1行のクラスと DOM 生成。サーバー側とクライアント側で共有
    youtube.ts              YouTube URL の解析と Markdown 内の埋め込み (remark プラグイン)
  layouts/Layout.astro      全ページ共通の <head>。title / description / image / noindex / breadcrumbs を props で受け、canonical・OGP・パンくずの JSON-LD を出す
  styles/global.css         Tailwind の @theme と Markdown 用スタイル
public/robots.txt           sitemap (`@astrojs/sitemap` が /sitemap-index.xml を生成) の場所を書いている
wrangler.jsonc              Cloudflare Workers の設定
docs/color-paret.md         配色メモ。色を足すときは global.css の @theme と揃える
```

### よくある作業

- **プロフィール / 所属を変える:** `src/content/profile.md` の frontmatter (名前・肩書・アイコン・所属) を編集する
- **作品を追加:** `src/content/works/_template.md` をコピーして `<slug>.md` を作る (`_` 始まりは除外される)。`/works/<slug>` とトップの Works に出る
- **SNS を追加:** `src/content/sns.md` の `items` に1件足す。アイコンは `public/icons/` (`icon` 省略時はフッターのみに出る)
- **Links (ほかの人のサイト) を追加:** `src/content/links/_template.yml` をコピーして `<名前>.yml` を作る (`_` 始まりは除外、ファイル名の順に並ぶ)。1件もなくても見出しと相互リンクの案内「相互リンク → GitHub PR or Twitter」(`Links.astro`。Twitter は `sns.md` の X を使う) は出る。ほかの人はテンプレ入りの新規ファイル作成画面から PR を出すか、Twitter で頼む
- **経歴 (Timeline) を追加:** `src/content/timeline.md` の `items` に1件足す (`date` 順に並ぶ)
- **好きなものを追加:** `src/content/favorites/<分類>.md` の `items` に足す。画像は `public/photos/favorites/`。音楽 (list) のサムネは正方形で、既定は切らずに収める。正方形のジャケットなどは `crop: true` で拡大して切り抜く
- **好きなものの分類を増やす:** `src/content/favorites/` に md を1つ作る。`display` で見せ方 (`covers` / `list` / `gallery`) を選び、`order` で並び順を決める。本文に書いた文章は見出しの下に出る。`items` が空の分類は出ない
- **記事一覧の行の見た目を変える:** `src/lib/articleRow.ts` だけを直す。トップと記事一覧のスクリプトも同じクラスを使っている
- **記事一覧の絞り込み:** JS を使わず、隠しラジオボタン (`#filter-*`) と CSS で動かしている。サービスを足すときは `articles/index.astro` の `filters` と、`articleRow.ts` の行のクラス・空のときの文言のクラスに同じ形で足す

## SEO

- 新しいページを作るときは `Layout` に `title` と `description` を渡す。渡さないとトップ用の既定値になる
- ドメインは `https://yub4-arema.dev` (`astro.config.mjs` の `site`)。canonical・sitemap・OGP の URL はここから作られる
- 作品ページは作品の `title`・`summary`・`image` が title・description・共有カードになる。`summary` は検索結果にそのまま出るので、1〜2行で内容が伝わるように書く
- 検索に出したくないページは `Layout` に `noindex` を渡す (404 が例)

## デザインの方針

- Hero より下は**白背景のフラットなデザイン**。カード・枠・影・グラス表現・光る点・タイトル横の棒など、部品の存在を強調する装飾は付けない
- 区切りは余白と細い線 (`border-ink/10`) で付ける。強調は位置・文字の大きさ・太さで付ける
- 主役は Works と Articles。好きなもの・Timeline はそれより控えめにする
- ホバーで要素を拡大・移動・変形させない。下線や色が少し変わる程度にとどめる
- ダークモードは `ink` と `paper` を差し替えて実現する。背景は `bg-paper` を使い、`bg-white` は書かない
- テーマの切り替えは CSS だけで動かす。`ThemeToggle.astro` のチェックボックスを body の先頭に置き、`global.css` が `prefers-color-scheme` と兄弟セレクタ (`#theme-toggle:checked ~ *`) で `dark:` バリアントと `ink` / `paper` の差し替えを決める (未チェックで端末の設定どおり、チェックで逆)。`:has()` は html にしかないもの (スクロールバーの色・html の背景) の補助にだけ使う。JS は選んだテーマを localStorage に保存して、次のページでチェック状態を戻すだけを受け持つ
- 文字色は `text-ink` に透明度を付けて使い分ける (`text-ink/70` 本文、`text-ink/60` 補足)。文字は `/60` より薄くしない。ライトで `/50` だとコントラスト比が 3.5:1 で、WCAG AA の 4.5:1 に届かない
- リンクは色の濃さだけで見分けさせず、下線を付ける (文章の中のリンク・フッター)。下線の色は `decoration-ink/50` 以上にする。それより薄いと背景との差が 3:1 を切る

## コードの書き方

- スタイルは Tailwind のクラスで書く。例外は2つ
  - Hero と SNS アイコン (`index.astro` の `<style>`、`sns.astro`): 素の CSS のまま
  - Markdown から生成される要素: `global.css` の `.markdown-content` で `@apply` を使う
- 色などのトークンは `global.css` の `@theme` に置く。CSS 変数を新しく生やさない
- コメントと UI の文言は日本語
- `.astro` のフロントマターのコメントに `<script>` という文字列を書かない。Vite の依存スキャンがスクリプトタグと誤認して失敗する

## Git

- `main` に直接 push してよい。`main` は本番にデプロイされるので、push 前に `pnpm lint`・`pnpm fmt:check`・`pnpm build` を通す
- ユーザーが PR を求めたときだけブランチを切って PR を出す
- 作業が終わって確認が通ったら、確認を取らずにコミットして `main` に push する。毎回の作業でそうする
- コミットメッセージは `feat:` / `fix:` / `style:` / `chore:` / `ci:` などの接頭辞 + 日本語
