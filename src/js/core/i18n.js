import en from "../../i18n/en.json";

const dictionaries = { en };
let current = "en";

function lookup(dict, key) {
  return key.split(".").reduce((node, part) => (node ? node[part] : undefined), dict);
}

export function t(key, vars = {}) {
  const value = lookup(dictionaries[current], key);
  if (typeof value !== "string") {
    return key;
  }
  return value.replace(/\{(\w+)\}/g, (_, name) => (name in vars ? vars[name] : `{${name}}`));
}

export function setLanguage(lang) {
  if (dictionaries[lang]) {
    current = lang;
    document.documentElement.lang = lang;
  }
}

export function applyTranslations(root = document) {
  root.querySelectorAll("[data-i18n]").forEach((el) => {
    el.textContent = t(el.dataset.i18n, JSON.parse(el.dataset.i18nVars || "{}"));
  });
  root.querySelectorAll("*").forEach((el) => {
    for (const attr of el.getAttributeNames()) {
      const match = /^data-i18n-(?!vars$)(.+)$/.exec(attr);
      if (match) {
        el.setAttribute(match[1], t(el.getAttribute(attr), JSON.parse(el.dataset.i18nVars || "{}")));
      }
    }
  });
}
