import { getCollection, getEntry } from "astro:content";

// 1ファイルだけのコレクション (profile / sns / timeline) を取り出す
async function single<C extends "profile" | "sns" | "timeline">(collection: C) {
  const entry = await getEntry(collection, collection);
  if (!entry) throw new Error(`src/content/${collection}.md が見つからない`);
  return entry;
}

export const getProfile = () => single("profile");

export async function getSnsLinks() {
  return (await single("sns")).data.items;
}

// ファイル名の順に並べる
export async function getFriendSites() {
  const entries = await getCollection("links");
  return entries.toSorted((a, b) => a.id.localeCompare(b.id)).map((entry) => entry.data);
}

export async function getTimeline() {
  return (await single("timeline")).data.items.toSorted((a, b) => a.date.localeCompare(b.date));
}
