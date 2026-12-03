// AniList (https://anilist.co) から漫画の表紙 URL をビルド時にまとめて取得する。
// 取得に失敗してもビルドは止めず、表紙なしのまま出す
export async function fetchAnilistCovers(ids: number[]): Promise<Map<number, string>> {
  const covers = new Map<number, string>();
  if (ids.length === 0) return covers;

  try {
    const res = await fetch("https://graphql.anilist.co", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: `query ($ids: [Int], $perPage: Int) {
          Page(perPage: $perPage) {
            media(id_in: $ids, type: MANGA) { id coverImage { large } }
          }
        }`,
        variables: { ids, perPage: Math.min(ids.length, 50) },
      }),
    });
    if (!res.ok) throw new Error(`AniList: ${res.status}`);

    const json = (await res.json()) as {
      data?: { Page?: { media?: Array<{ id: number; coverImage?: { large?: string } }> } };
    };
    for (const media of json.data?.Page?.media ?? []) {
      if (media.coverImage?.large) covers.set(media.id, media.coverImage.large);
    }
  } catch (error) {
    console.warn("AniList の表紙を取得できませんでした", error);
  }
  return covers;
}
