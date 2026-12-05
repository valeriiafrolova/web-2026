/**
 * Reports user-visible strings in the generated HTML that have no i18n key.
 * Course/instructor/review records come from the dataset (courses.json, content.json -> API in LR4)
 * and are intentionally not translated, so they are listed in IGNORE below.
 *
 * Usage: npm run check:i18n
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const srcDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "src");
const ATTRS = ["placeholder", "aria-label", "alt", "title"];
const VOID = new Set(["meta", "link", "img", "input", "br", "hr", "source"]);
const SKIP = new Set(["script", "style"]);

const courses = JSON.parse(await readFile(path.join(srcDir, "data", "courses.json"), "utf8"));
const content = JSON.parse(await readFile(path.join(srcDir, "data", "content.json"), "utf8"));
const dataset = new Set();
const collect = (value) => {
  if (typeof value === "string") {dataset.add(value.trim());}
  else if (Array.isArray(value)) {value.forEach(collect);}
  else if (value && typeof value === "object") {Object.values(value).forEach(collect);}
};
collect(courses);
collect(content.categories);
collect(content.levels);
collect(content.homeTestimonials);
collect(content.courseDetails);

// Not translatable: brand names, e-mail addresses and HTML entities used as glyphs (&times; &copy; ...)
const BRANDS = new Set(["Instagram", "Discord", "TikTok", "YouTube", "LinkedIn", "Telegram"]);
collect(content.popularSearches);
const translatable = (text) => {
  const plain = text.replace(/&#?\w+;/g, "").trim();
  return /[A-Za-z]/.test(plain) && !/@/.test(plain) && !BRANDS.has(plain);
};

const decode = (s) => s.replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&#39;/g, "'");
const isDataset = (text) => [...dataset].some((d) => d && text.includes(d));

let problems = 0;
const files = (await readdir(srcDir)).filter((f) => f.endsWith(".html"));
for (const file of files) {
  const html = await readFile(path.join(srcDir, file), "utf8");
  const tagRe = /<(\/?)([a-zA-Z0-9]+)([^>]*)>|([^<]+)/g;
  const stack = [];
  const missing = new Set();
  let m;
  while ((m = tagRe.exec(html))) {
    if (m[4] !== undefined) {
      const text = decode(m[4]).replace(/\s+/g, " ").trim();
      const top = stack[stack.length - 1];
      if (!top || top.skip || top.i18n || !translatable(text) || isDataset(text)) {continue;}
      if (stack.some((e) => e.i18n)) {continue;}
      missing.add(`text: ${text}`);
      continue;
    }
    const [, closing, tag, attrs] = m;
    if (closing) {
      stack.pop();
      continue;
    }
    const lower = tag.toLowerCase();
    for (const attr of ATTRS) {
      const am = new RegExp(`\\s${attr}="([^"]*)"`).exec(attrs);
      if (am && translatable(am[1]) && !new RegExp(`data-i18n-${attr}=`).test(attrs) && !isDataset(decode(am[1]))) {
        missing.add(`${attr}: ${decode(am[1])}`);
      }
    }
    if (lower === "meta" && /name="description"/.test(attrs) && !/data-i18n-content=/.test(attrs)) {missing.add("meta description");}
    if (!VOID.has(lower) && !attrs.endsWith("/")) {
      stack.push({ skip: SKIP.has(lower), i18n: /\sdata-i18n="/.test(attrs) });
    }
  }
  if (missing.size) {
    problems += missing.size;
    console.log(`\n${file}: ${missing.size} string(s) without i18n key`);
    missing.forEach((s) => console.log(`  - ${s}`));
  }
}
console.log(problems ? `\n${problems} untranslated string(s).` : "All UI strings have i18n keys.");
process.exitCode = problems ? 1 : 0;
