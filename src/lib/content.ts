import { getCollection, getEntry } from "astro:content";

// 1ファイルだけのコレクション (profile / sns / links) を取り出す
async function single<C extends "profile" | "sns" | "links">(collection: C) {
  const entry = await getEntry(collection, collection);
  if (!entry) throw new Error(`src/content/${collection}.md が見つからない`);
  return entry;
}

export const getProfile = () => single("profile");

export async function getSnsLinks() {
  return (await single("sns")).data.items;
}

export async function getFriendSites() {
  return (await single("links")).data.items;
}

export async function getTimeline() {
  return (await getCollection("timeline")).toSorted((a, b) =>
    a.data.date.localeCompare(b.data.date),
  );
}
