/**
 * Renders EJS pages (src/views/pages/*.ejs) into static HTML files in src/.
 * Shared blocks (header, footer, course card, ...) live in src/views/partials.
 * Data for the templates comes from src/data/*.json.
 *
 * Usage: npm run build:html
 */
import { readdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ejs from "ejs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const srcDir = path.join(root, "src");
const pagesDir = path.join(srcDir, "views", "pages");
const dataDir = path.join(srcDir, "data");

async function readJson(name) {
  const raw = await readFile(path.join(dataDir, `${name}.json`), "utf8");
  return JSON.parse(raw);
}

/**
 * i18n helpers available in every template.
 * The dictionary src/i18n/en.json is the single source of truth for UI strings:
 *   t(key, vars)                 -> text from the dictionary ({name} placeholders)
 *   i18n(key, vars)              -> ' data-i18n="key"' (text nodes)
 *   i18nAttr(attr, key, vars)    -> 'attr="text" data-i18n-attr="key"' (placeholder, aria-label, alt, title, content)
 * A missing key stops the build, so markup and dictionary cannot drift apart.
 */
function createI18n(dict) {
  const lookup = (key) => {
    const value = key.split(".").reduce((node, part) => (node ? node[part] : undefined), dict);
    if (typeof value !== "string") {throw new Error(`Missing i18n key: ${key}`);}
    return value;
  };
  const t = (key, vars = {}) => lookup(key).replace(/\{(\w+)\}/g, (_, name) => (name in vars ? vars[name] : `{${name}}`));
  const escapeAttr = (text) => String(text).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  const varsAttr = (vars) => (vars ? ` data-i18n-vars='${JSON.stringify(vars).replace(/'/g, "&#39;")}'` : "");
  const i18n = (key, vars) => ` data-i18n="${key}"${varsAttr(vars)}`;
  const i18nAttr = (attr, key, vars) => `${attr}="${escapeAttr(t(key, vars))}" data-i18n-${attr}="${key}"${varsAttr(vars)}`;
  return { t, i18n, i18nAttr };
}

async function build() {
  const dict = JSON.parse(await readFile(path.join(srcDir, "i18n", "en.json"), "utf8"));
  const data = {
    ...createI18n(dict),
    site: await readJson("site"),
    courses: await readJson("courses"),
    content: await readJson("content")
  };

  const files = (await readdir(pagesDir)).filter((file) => file.endsWith(".ejs"));

  for (const file of files) {
    const pageName = path.basename(file, ".ejs");
    const html = await ejs.renderFile(path.join(pagesDir, file), { ...data, pageName });
    const outFile = path.join(srcDir, `${pageName}.html`);
    await writeFile(outFile, html, "utf8");
    console.log(`✓ ${path.relative(root, outFile)}`);
  }
}

build().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
