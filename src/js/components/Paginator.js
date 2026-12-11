import { t } from "../core/i18n.js";

export function pageWindow(page, pages) {
  if (pages <= 7) {
    return Array.from({ length: pages }, (_, index) => index + 1);
  }
  const items = new Set([1, pages, page - 1, page, page + 1]);
  if (page <= 3) {
    [2, 3, 4].forEach((value) => items.add(value));
  }
  if (page >= pages - 2) {
    [pages - 3, pages - 2, pages - 1].forEach((value) => items.add(value));
  }
  const sorted = [...items].filter((value) => value >= 1 && value <= pages).sort((a, b) => a - b);
  return sorted.flatMap((value, index) => (index && value - sorted[index - 1] > 1 ? ["gap", value] : [value]));
}

export class Paginator {
  constructor(root, { onChange }) {
    this.root = root;
    this.onChange = onChange;
    this.root.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-page]");
      if (button && !button.disabled) {
        this.onChange(Number(button.dataset.page));
      }
    });
  }

  render({ page, total, limit }) {
    const pages = Math.ceil(total / limit);
    if (pages <= 1) {
      this.root.hidden = true;
      this.root.innerHTML = "";
      return;
    }
    this.root.hidden = false;

    const step = (target, kind, label, disabled) => `<li class="pagination__item">
      <button class="pagination__link pagination__link--${kind}${disabled ? " pagination__link--disabled" : ""}" type="button" data-page="${target}" aria-label="${label}"${disabled ? " disabled" : ""}>${kind === "prev" ? "&lsaquo;" : "&rsaquo;"}</button>
    </li>`;

    const number = (value) => `<li class="pagination__item">
      <button class="pagination__link${value === page ? " pagination__link--active" : ""}" type="button" data-page="${value}"${value === page ? ' aria-current="page"' : ""}>
        <span class="u-visually-hidden">${t("courses.pageHidden")}</span> ${value}
      </button>
    </li>`;

    const gap = '<li class="pagination__item"><span class="pagination__ellipsis" aria-hidden="true">…</span></li>';

    this.root.innerHTML = `<ul class="pagination__list">
      ${step(page - 1, "prev", t("courses.previousPage"), page === 1)}
      ${pageWindow(page, pages)
        .map((value) => (value === "gap" ? gap : number(value)))
        .join("")}
      ${step(page + 1, "next", t("courses.nextPage"), page === pages)}
    </ul>`;
  }
}
