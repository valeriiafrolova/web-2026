import { t } from "../core/i18n.js";
import { esc, initials, money, number } from "../utils/format.js";
import { likedStore } from "../utils/idStore.js";
import { topicImage } from "../utils/topicImage.js";

const IMAGE_SIZES = "(min-width: 1280px) 310px, (min-width: 768px) 45vw, calc(100vw - 32px)";

export class ListView {
  constructor(root, { onRetry, onClear } = {}) {
    this.root = root;
    this.onRetry = onRetry;
    this.onClear = onClear;
    this.root.addEventListener("click", (event) => {
      if (event.target.closest('[data-action="retry"]')) {
        this.onRetry?.();
      }
      if (event.target.closest('[data-action="clear"]')) {
        this.onClear?.();
      }
    });
  }

  setBusy(busy) {
    this.root.setAttribute("aria-busy", String(busy));
  }

  renderLoading(count = 6) {
    this.setBusy(true);
    const skeleton = `<li class="card-list__item">
      <article class="course-card course-card--skeleton" aria-hidden="true">
        <div class="skeleton skeleton--media"></div>
        <div class="skeleton skeleton--title"></div>
        <div class="skeleton skeleton--line"></div>
        <div class="skeleton skeleton--line skeleton--short"></div>
      </article>
    </li>`;
    this.root.innerHTML = `<li class="u-visually-hidden" role="status">${t("states.loadingCourses")}</li>${skeleton.repeat(count)}`;
  }

  renderError(message) {
    this.setBusy(false);
    this.root.innerHTML = `<li class="card-list__item card-list__item--full">
      <div class="state state--error" role="alert">
        <p class="state__title">${t("states.errorTitle")}</p>
        <p class="state__text">${esc(message)}</p>
        <button class="button button--outline state__action" type="button" data-action="retry">${t("states.retry")}</button>
      </div>
    </li>`;
  }

  renderNotFound() {
    this.setBusy(false);
    this.root.innerHTML = `<li class="card-list__item card-list__item--full">
      <div class="state" role="alert">
        <p class="state__title">${t("states.notFoundTitle")}</p>
        <p class="state__text">${t("states.notFoundText")}</p>
        <a class="button button--outline state__action" href="courses.html#/list">${t("states.backToCourses")}</a>
      </div>
    </li>`;
  }

  renderEmpty({ clearable = false } = {}) {
    this.setBusy(false);
    this.root.innerHTML = `<li class="card-list__item card-list__item--full">
      <div class="state">
        <p class="state__title">${t("states.emptyTitle")}</p>
        <p class="state__text">${t("states.emptyText")}</p>
        ${clearable ? `<button class="button button--outline state__action" type="button" data-action="clear">${t("states.clearFilters")}</button>` : ""}
      </div>
    </li>`;
  }

  render(items, { categories = new Map(), clearable = false } = {}) {
    if (!items.length) {
      this.renderEmpty({ clearable });
      return;
    }
    this.setBusy(false);
    this.root.innerHTML = items.map((item) => this.cardTemplate(item, categories)).join("");
  }

  cardTemplate(item, categories) {
    const liked = likedStore.has(item.id);
    return `<li class="card-list__item">
      <article class="course-card course-card--${esc(item.image)}" data-id="${item.id}">
        ${topicImage(item.image, { className: "course-card__media", sizes: IMAGE_SIZES })}
        <button class="course-card__like" type="button" data-action="like" data-id="${item.id}" data-likes="${item.likes}" aria-pressed="${liked}" aria-label="${esc(t("likes.like", { title: item.title }))}">
          <span class="course-card__like-count">${number(item.likes)}</span><span class="u-visually-hidden"> ${t("likes.count")}</span>
        </button>
        <div class="course-card__body">
          <p class="badge badge--outline course-card__category">${esc(categories.get(item.categoryId) ?? "")}</p>
          <h3 class="course-card__title">${esc(item.title)}</h3>
          <p class="course-card__description">${esc(item.summary)}</p>
          <p class="course-card__author">
            <span class="avatar avatar--sm" aria-hidden="true">${esc(initials(item.instructorName))}</span>
            <span class="u-visually-hidden">${t("courseCard.instructor")}</span> ${esc(item.instructorName)}
          </p>
          <ul class="course-card__meta">
            <li class="course-card__meta-item course-card__meta-item--rating"><span class="u-visually-hidden">${t("courseCard.rating")}</span> ${item.rating}</li>
            <li class="course-card__meta-item course-card__meta-item--lessons">${t("courseCard.lessons", { count: item.lessonsCount })}</li>
            <li class="course-card__meta-item course-card__meta-item--duration">${t("courseCard.hours", { count: item.durationHours })}</li>
          </ul>
        </div>
        <footer class="course-card__footer">
          <a class="course-card__link" href="course-details.html#/item/${item.id}"><span>${t("courseCard.viewDetails")}</span><span class="u-visually-hidden">: ${esc(item.title)}</span></a>
          <p class="course-card__price"><span class="u-visually-hidden">${t("courseCard.price")}</span> <data value="${item.price}">${money(item.price)}</data></p>
        </footer>
      </article>
    </li>`;
  }
}
