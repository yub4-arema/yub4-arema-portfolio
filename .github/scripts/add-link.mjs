// issue フォーム「Links にサイトを追加」の本文を読み、src/content/links.md の items に1件足す。
// .github/workflows/add-link.yml から呼ばれる。依存パッケージは使わない (Actions の Node だけで動かす)
//
// 入力 (環境変数):
//   ISSUE_BODY   issue の本文 (フォームが作る "### 見出し" + 値 の形)
//   LINKS_FILE   書き換えるファイル。省略時は src/content/links.md
//   ERROR_FILE   失敗したときに理由を書き出すファイル (issue へのコメントに使う)
//   GITHUB_OUTPUT  成功したときに name / href を書き出す
import { appendFileSync, readFileSync, writeFileSync } from "node:fs";

const LIMITS = { name: 40, description: 60 };

// フォームの見出しとキーの対応。見出しを変えたら add-link.yml (ISSUE_TEMPLATE) も揃える
const HEADINGS = {
  サイト名: "name",
  "サイトの URL": "href",
  一言紹介: "description",
};

class InputError extends Error {}

function clean(value) {
  return (
    value
      // 制御文字・不可視の書式文字・行区切りを消す (YAML と表示を壊さないため)
      .replaceAll(/[\p{Cc}\p{Cf}\p{Zl}\p{Zp}]/gu, " ")
      .replaceAll(/\s+/g, " ")
      .trim()
  );
}

export function parseIssueBody(body) {
  const fields = {};
  let key;
  let lines = [];
  const flush = () => {
    if (key) fields[key] = clean(lines.join("\n"));
  };
  for (const line of body.replaceAll("\r\n", "\n").split("\n")) {
    const heading = line.match(/^###\s+(.+?)\s*$/);
    if (heading) {
      flush();
      key = HEADINGS[heading[1]];
      lines = [];
    } else if (key) {
      lines.push(line);
    }
  }
  flush();
  for (const [k, v] of Object.entries(fields)) {
    // フォームで空欄だった項目は "_No response_" になる
    if (v === "" || v === "_No response_") delete fields[k];
  }
  return fields;
}

export function validate(fields) {
  const { name, href, description } = fields;
  if (!name) throw new InputError("「サイト名」が空です。");
  if (!href) throw new InputError("「サイトの URL」が空です。");
  if ([...name].length > LIMITS.name) {
    throw new InputError(`「サイト名」は ${LIMITS.name} 文字までにしてください。`);
  }
  if (description && [...description].length > LIMITS.description) {
    throw new InputError(`「一言紹介」は ${LIMITS.description} 文字までにしてください。`);
  }
  let url;
  try {
    url = new URL(href);
  } catch {
    throw new InputError("「サイトの URL」が URL として読めません。");
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") {
    throw new InputError("「サイトの URL」は http:// か https:// で始めてください。");
  }
  if (url.username || url.password) {
    throw new InputError("「サイトの URL」にユーザー名やパスワードを含めないでください。");
  }
  return { name, href: url.href, description };
}

// YAML の引用符付き文字列にする。oxfmt (fmt:check) と同じく、基本はダブルクォートで、
// 中に " が ' より多いときだけシングルクォートにする。clean() 済みで改行や制御文字は無い
function quote(value) {
  const double = value.split('"').length - 1;
  const single = value.split("'").length - 1;
  return double > single ? `'${value.replaceAll("'", "''")}'` : JSON.stringify(value);
}

// 末尾のスラッシュと大文字小文字の違いは同じサイトとみなす
const sameSite = (a, b) =>
  a.replace(/\/+$/, "").toLowerCase() === b.replace(/\/+$/, "").toLowerCase();

export function addLink(source, link) {
  const lines = source.split("\n");
  // frontmatter の範囲 (1行目の --- から次の --- まで)
  if (lines[0] !== "---") throw new Error("links.md が --- で始まっていない");
  const end = lines.indexOf("---", 1);
  if (end === -1) throw new Error("links.md の frontmatter が閉じていない");

  const itemsIndex = lines.findIndex((line, i) => i < end && line.startsWith("items:"));
  if (itemsIndex === -1) throw new Error("links.md に items: が無い");
  if (/^items:\s*\[\s*\]\s*$/.test(lines[itemsIndex])) lines[itemsIndex] = "items:";

  for (const line of lines.slice(itemsIndex + 1, end)) {
    const existing = line.match(/^\s*-?\s*href:\s*["']?([^"'\s]+)/);
    if (existing && sameSite(existing[1], link.href)) {
      throw new InputError(`${link.href} はもう Links に載っています。`);
    }
  }

  const entry = [`  - name: ${quote(link.name)}`, `    href: ${quote(link.href)}`];
  if (link.description) entry.push(`    description: ${quote(link.description)}`);

  // 書き方の例のコメント (「# 例:」) があればその前、無ければ frontmatter の最後に足す
  const example = lines.findIndex(
    (line, i) => i > itemsIndex && i < end && /^\s*#\s*例/.test(line),
  );
  lines.splice(example === -1 ? end : example, 0, ...entry);
  return lines.join("\n");
}

function main() {
  const file = process.env.LINKS_FILE ?? "src/content/links.md";
  try {
    const link = validate(parseIssueBody(process.env.ISSUE_BODY ?? ""));
    writeFileSync(file, addLink(readFileSync(file, "utf8"), link));
    if (process.env.GITHUB_OUTPUT) {
      appendFileSync(process.env.GITHUB_OUTPUT, `name=${link.name}\nhref=${link.href}\n`);
    }
    console.log(`追加: ${link.name} (${link.href})`);
  } catch (error) {
    const message =
      error instanceof InputError
        ? error.message
        : "links.md を書き換えられませんでした。Actions のログを確認してください。";
    if (process.env.ERROR_FILE) writeFileSync(process.env.ERROR_FILE, message);
    console.error(error);
    process.exitCode = 1;
  }
}

if (import.meta.url === `file://${process.argv[1]}`) main();
