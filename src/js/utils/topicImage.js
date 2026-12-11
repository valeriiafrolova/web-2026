import { esc } from "./format.js";

const WIDTHS = [172, 344, 688];

export function topicImageInner(image, { className, sizes, alt = "", loading = "lazy" }) {
  const base = `assets/img/topics/${image}-`;
  const set = (ext) => WIDTHS.map((width) => `${base}${width}.${ext} ${width}w`).join(", ");
  return `<source type="image/webp" srcset="${set("webp")}" sizes="${esc(sizes)}">
    <img class="${className}-img" src="${base}344.png" srcset="${set("png")}" sizes="${esc(sizes)}" width="344" height="184" alt="${esc(alt)}" loading="${loading}" decoding="async">`;
}

export function topicImage(image, options) {
  return `<picture class="${options.className}">${topicImageInner(image, options)}</picture>`;
}
