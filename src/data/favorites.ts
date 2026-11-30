// 好きなもの。1件 = 1行で足していく
// image は public/ からのパス（例: "/photos/favorites/xxx.jpg"）。無ければ省略でOK

export interface Manga {
  title: string;
  image?: string;
  href?: string;
}

export interface Music {
  title: string;
  artist: string;
  image?: string;
  href?: string;
}

export interface Illustration {
  image: string;
  alt: string;
  // 作者名やクレジット。自分の絵なら省略
  credit?: string;
  href?: string;
}

// TODO: 仮の行。実際の作品に置き換える
export const manga: Manga[] = [
  { title: "漫画タイトル1" },
  { title: "漫画タイトル2" },
  { title: "漫画タイトル3" },
  { title: "漫画タイトル4" },
  { title: "漫画タイトル5" },
];

// TODO: 仮の行。実際の曲に置き換える
export const music: Music[] = [
  { title: "曲名1", artist: "アーティスト名" },
  { title: "曲名2", artist: "アーティスト名" },
  { title: "曲名3", artist: "アーティスト名" },
];

// TODO: 画像を public/photos/favorites/ に置いて追加する。空ならこのグループは表示されない
export const illustrations: Illustration[] = [];
