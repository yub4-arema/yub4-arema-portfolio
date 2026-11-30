// SNS などのリンク。Hero のアイコン・ページ下の Links・フッターで共有する
export interface SiteLink {
  name: string;
  id: string;
  href: string;
  // 無いものは Hero に出さず、Links では頭文字で代用する
  icon?: string;
  // アイコンの下地。白抜きのアイコンは暗い色にする
  bg: string;
}

export const siteLinks: SiteLink[] = [
  {
    name: "GitHub",
    id: "@yub4-arema",
    href: "https://github.com/yub4-arema",
    icon: "/icons/github-mark-white.svg",
    bg: "#18181b",
  },
  {
    name: "X",
    id: "@yub4_arema",
    href: "https://twitter.com/yub4_arema",
    icon: "/icons/logo-white.png",
    bg: "#0a0a0c",
  },
  {
    name: "Zenn",
    id: "yub4_arema",
    href: "https://zenn.dev/yub4_arema",
    icon: "/icons/logo-only.svg",
    bg: "#ffffff",
  },
  {
    name: "note",
    id: "yub4_arema",
    href: "https://note.com/yub4_arema",
    icon: "/icons/note-icon.svg",
    bg: "#ffffff",
  },
  {
    name: "YouTube",
    id: "@湯葉あれま",
    href: "https://www.youtube.com/@湯葉あれま",
    icon: "/icons/youtube-icon.svg",
    bg: "#ffffff",
  },
  {
    name: "Sizu.me",
    id: "yub4_arema",
    href: "https://sizu.me/yub4_arema",
    bg: "#f4f4f2",
  },
];
