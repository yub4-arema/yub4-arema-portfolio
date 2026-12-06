import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// 作品の解説。src/content/works/<slug>.md を1つ置くと /works/<slug> ができる (_始まりはテンプレ扱い)
const works = defineCollection({
  loader: glob({ pattern: ["**/*.md", "!**/_*.md"], base: "./src/content/works" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    image: z.string().optional(),
    // 作品そのもの（「サイトを開く」ボタン）
    url: z.string().url().optional(),
    // GitHub・紹介動画・スライドなど。label を省くと URL から自動で付ける
    links: z.array(z.object({ url: z.string().url(), label: z.string().optional() })).default([]),
    // 一番上にスクリーンショットの代わりに出す YouTube 動画
    video: z.string().url().optional(),
    tags: z.array(z.string()).default([]),
    // 一覧での並び順。小さいほど上
    order: z.number().default(100),
  }),
});

// 好きなもの。src/content/favorites/<分類>.md を1つ置くと、トップに分類が1つ増える
const favorites = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/favorites" }),
  schema: z.object({
    // 分類の見出し (例: 漫画、音楽)
    title: z.string(),
    // 見せ方
    //   covers:  縦長の表紙を横に並べる (漫画・本・アニメなど)
    //   list:    小さい正方形の画像 + 名前 + 補足の行 (音楽など)
    //   gallery: 正方形の画像を敷き詰める (イラストなど)
    display: z.enum(["covers", "list", "gallery"]),
    // 分類の並び順。小さいほど上
    order: z.number().default(100),
    // 載せる件数の上限。超えた分は載せない (先頭から数える)。省略時は display ごとの既定値
    limit: z.number().int().positive().optional(),
    // スマホ (sm 未満) で載せる件数の上限。省略時は limit と同じ
    mobileLimit: z.number().int().positive().optional(),
    items: z
      .array(
        z.object({
          title: z.string(),
          // 作者・アーティスト・クレジットなど
          sub: z.string().optional(),
          // public/ からのパス (例: /photos/favorites/xxx.jpg)
          image: z.string().optional(),
          // 押すと別タブで開くリンク先。無ければリンクにならない
          href: z.string().url().optional(),
          // AniList の漫画 ID (anilist.co/manga/<ID>)。image が無ければ、その表紙を使う
          anilist: z.number().int().optional(),
          // list の正方形のサムネで、画像を拡大して枠いっぱいに切り抜くか。
          // 既定は切らずに全体を収める (横長の MV 向け)。正方形のジャケットは true にする
          crop: z.boolean().default(false),
        }),
      )
      .default([]),
  }),
});

// プロフィール。frontmatter が Hero とフッターになる
const profile = defineCollection({
  loader: glob({ pattern: "profile.md", base: "./src/content" }),
  schema: z.object({
    name: z.string(),
    handle: z.string(),
    tagline: z.string(),
    // public/ からのパス
    avatar: z.string(),
    // 所属。Hero の肩書の下に出る
    affiliation: z
      .array(z.object({ name: z.string(), href: z.string().url().optional() }))
      .default([]),
  }),
});

// 経歴。date の昇順で並ぶ
const timeline = defineCollection({
  loader: glob({ pattern: "timeline.md", base: "./src/content" }),
  schema: z.object({
    items: z
      .array(
        z.object({
          // 年月 (例: 2025-04)。この順に並ぶ
          date: z.string().regex(/^\d{4}(-\d{2})?(-\d{2})?$/),
          title: z.string(),
          content: z.string().optional(),
        }),
      )
      .default([]),
  }),
});

// 自分の SNS。Hero のアイコンとフッターに出る
const sns = defineCollection({
  loader: glob({ pattern: "sns.md", base: "./src/content" }),
  schema: z.object({
    items: z.array(
      z.object({
        name: z.string(),
        // 表示用のアカウント名 (例: @yub4_arema)
        account: z.string(),
        href: z.string().url(),
        // public/ からのパス。無いものは Hero に出さない (フッターには出る)
        icon: z.string().optional(),
        // アイコンの下地の色。白抜きのアイコンは暗い色にする
        bg: z.string().default("#ffffff"),
      }),
    ),
  }),
});

// ほかの人の個人サイト。トップ最下部の Links に出る
const links = defineCollection({
  loader: glob({ pattern: "links.md", base: "./src/content" }),
  schema: z.object({
    items: z
      .array(
        z.object({
          name: z.string(),
          href: z.string().url(),
          // 一言紹介。無ければドメインを出す
          description: z.string().optional(),
          // public/ からのパス。無ければ頭文字で代用
          image: z.string().optional(),
        }),
      )
      .default([]),
  }),
});

export const collections = { works, favorites, profile, timeline, sns, links };
