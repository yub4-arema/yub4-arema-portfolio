# AGENTS.md

湯葉あれま (yub4-arema) の個人ポートフォリオサイト。Astro + Tailwind CSS v4 で作り、Vercel にデプロイしている。

## コマンド

Node と pnpm のバージョンは `.prototools` で proto が管理する。npm / npx / yarn は使わない。

```sh
pnpm install          # 依存の追加は pnpm add / pnpm add -D
pnpm dev              # 開発サーバー
pnpm build            # 本番ビルド (dist/)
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
    index.astro             トップ。Hero → Works → Articles → 好きなもの → About/Timeline → Links
    articles/index.astro    記事一覧 (サービスで絞り込み)
    works/[slug].astro      作品の解説ページ
  components/               各セクションの部品
  content/                  Markdown ベースのコンテンツ (スキーマは src/content.config.ts)
    profile.md              プロフィール (frontmatter: Hero/フッター、本文: About Me)
    sns.md                  自分の SNS。Hero のアイコンとフッターで共有
    links.md                ほかの人の個人サイト (トップ最下部の Links)
    works/*.md              作品1つ = 1ファイル
    favorites/*.md          好きなものの分類1つ = 1ファイル (漫画・音楽など)
    timeline/*.md           経歴1件 = 1ファイル (date の昇順で並ぶ)
  lib/
    content.ts              profile / sns / links / timeline の取得ヘルパー
    articles.ts             Zenn / note / Sizu.me の RSS をビルド時に取得
    articleRow.ts           記事1行のクラスと DOM 生成。サーバー側とクライアント側で共有
    youtube.ts              YouTube URL の解析と Markdown 内の埋め込み (remark プラグイン)
  styles/global.css         Tailwind の @theme と Markdown 用スタイル
api/articles.js             Vercel Function。公開後も記事一覧を最新にするために使う
```

### よくある作業

- **プロフィール / About Me を変える:** `src/content/profile.md` の frontmatter (名前・肩書・アイコン等) や本文を編集する
- **作品を追加:** `src/content/works/<slug>.md` を作る。`/works/<slug>` とトップの Works に出る。`links` に GitHub などを書くとボタンになり、本文に YouTube の URL だけの行を書くと埋め込まれる。書き方は `25_bot.md` のコメントを参照
- **SNS を追加:** `src/content/sns.md` の `items` に1件足す。アイコンは `public/icons/` (`icon` 省略時はフッターのみに出る)
- **Links (ほかの人のサイト) を追加:** `src/content/links.md` の `items` に1件足す。空ならセクションごと出ない
- **経歴 (Timeline) を追加:** `src/content/timeline/<date>.md` を作る (`date`・`title` と本文)。`date` 順に並ぶ
- **好きなものを追加:** `src/content/favorites/<分類>.md` の `items` に足す。画像は `public/photos/favorites/`
- **好きなものの分類を増やす:** `src/content/favorites/` に md を1つ作る。`display` で見せ方 (`covers` / `list` / `gallery`) を選び、`order` で並び順を決める。本文に書いた文章は見出しの下に出る。`items` が空の分類は出ない
- **記事一覧の行の見た目を変える:** `src/lib/articleRow.ts` だけを直す。トップと記事一覧のスクリプトも同じクラスを使っている

## デザインの方針

- Hero より下は**白背景のフラットなデザイン**。カード・枠・影・グラス表現・光る点・タイトル横の棒など、部品の存在を強調する装飾は付けない
- 区切りは余白と細い線 (`border-ink/10`) で付ける。強調は位置・文字の大きさ・太さで付ける
- 主役は Works と Articles。好きなもの・About・Timeline はそれより控えめにする
- ホバーで要素を拡大・移動・変形させない。下線や色が少し変わる程度にとどめる
- 文字色は `text-ink` に透明度を付けて使い分ける (`text-ink/70` 本文、`text-ink/50` 補足)

## コードの書き方

- スタイルは Tailwind のクラスで書く。例外は2つ
  - Hero と SNS アイコン (`index.astro` の `<style>`、`sns.astro`): 素の CSS のまま
  - Markdown から生成される要素: `global.css` の `.markdown-content` で `@apply` を使う
- 色などのトークンは `global.css` の `@theme` に置く。CSS 変数を新しく生やさない
- コメントと UI の文言は日本語
- `.astro` のフロントマターのコメントに `<script>` という文字列を書かない。Vite の依存スキャンがスクリプトタグと誤認して失敗する

## Git

- `main` に直接 push しない。ブランチを切って PR を出す (Vercel は `main` を本番にデプロイする)
- コミットメッセージは `feat:` / `fix:` / `style:` / `chore:` / `ci:` などの接頭辞 + 日本語
