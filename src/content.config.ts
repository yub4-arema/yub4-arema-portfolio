import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

// 作品の解説。src/content/works/<slug>.md を1つ置くと /works/<slug> ができる
const works = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/works" }),
  schema: z.object({
    title: z.string(),
    summary: z.string(),
    image: z.string().optional(),
    // 作品そのもの（「サイトを開く」ボタン）
    url: z.string().url().optional(),
    // GitHub・紹介動画・スライドなど。label を省くと URL から自動で付ける
    links: z
      .array(z.object({ url: z.string().url(), label: z.string().optional() }))
      .default([]),
    // 一番上にスクリーンショットの代わりに出す YouTube 動画
    video: z.string().url().optional(),
    tags: z.array(z.string()).default([]),
    // 一覧での並び順。小さいほど上
    order: z.number().default(100),
  }),
});

export const collections = { works };
