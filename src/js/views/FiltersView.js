import { t } from "../core/i18n.js";
import { qs, qsa } from "../core/utils.js";
import { esc, money, number } from "../utils/format.js";
import { DEFAULTS, hasFilters } from "../utils/queryState.js";

const SEARCH_DEBOUNCE = 300;

export class FiltersView {
  constructor(root, { onChange }) {
    this.root = root;
    this.onChange = onChange;
    this.form = qs("#filters-form", root);
    this.search = qs("#course-search", root);
    this.sort = qs("#course-sort", root);
    this.categoryList = qs("#filter-categories", root);
    this.priceMin = qs("#price-min", root);
    this.priceMax = qs("#price-max", root);
    this.priceOutputs = qsa(".range__value", root);
    this.chips = qs("#active-filters", root);
    this.chipList = qs(".active-filters__list", this.chips);
    this.title = qs("#results-title", root);
    this.subtitle = qs("#results-subtitle", root);
    this.submit = qs(".filters__submit", root);
    this.toggleCount = qs(".catalog__filters-count-value", root);
    this.timer = null;
    this.categories = [];
    this.bind();
  }

  bind() {
    this.search.addEventListener("input", () => {
      clearTimeout(this.timer);
      this.timer = setTimeout(() => this.onChange({ q: this.search.value.trim(), page: 1 }), SEARCH_DEBOUNCE);
    });

    this.sort.addEventListener("change", () => this.onChange({ sort: this.sort.value, page: 1 }));

    this.categoryList.addEventListener("change", () => {
      const category = qsa("input:checked", this.categoryList).map((input) => input.value);
      this.onChange({ category, page: 1 });
    });

    this.form.addEventListener("change", (event) => {
      const { name, value } = event.target;
      if (name === "level") {
        this.onChange({ level: value === "all" ? "" : value, page: 1 });
      }
      if (name === "rating") {
        this.onChange({ rating: value, page: 1 });
      }
      if (name === "priceMin" || name === "priceMax") {
        this.commitPrice(name);
      }
    });

    this.form.addEventListener("input", (event) => {
      if (event.target.name === "priceMin" || event.target.name === "priceMax") {
        this.clampPrice(event.target.name);
        this.paintPrice();
      }
    });

    this.form.addEventListener("submit", (event) => {
      event.preventDefault();
      this.onChange({ page: 1 });
    });

    this.form.addEventListener("reset", (event) => {
      event.preventDefault();
      this.onChange(this.clearedState());
    });

    this.chips.addEventListener("click", (event) => {
      const clear = event.target.closest("[data-clear-all]");
      if (clear) {
        this.onChange(this.clearedState());
        return;
      }
      const chip = event.target.closest("[data-remove]");
      if (chip) {
        this.removeFilter(chip.dataset.remove);
      }
    });
  }

  clearedState() {
    return {
      q: DEFAULTS.q,
      category: [],
      level: DEFAULTS.level,
      priceMin: DEFAULTS.priceMin,
      priceMax: DEFAULTS.priceMax,
      rating: DEFAULTS.rating,
      page: 1
    };
  }

  removeFilter(token) {
    const [kind, value] = token.split(":");
    const current = this.current;
    const patch = { page: 1 };
    if (kind === "q") {
      patch.q = "";
    }
    if (kind === "category") {
      patch.category = current.category.filter((slug) => slug !== value);
    }
    if (kind === "level") {
      patch.level = "";
    }
    if (kind === "rating") {
      patch.rating = "";
    }
    if (kind === "price") {
      patch.priceMin = DEFAULTS.priceMin;
      patch.priceMax = DEFAULTS.priceMax;
    }
    this.onChange(patch);
  }

  clampPrice(changed) {
    const min = Number(this.priceMin.value);
    const max = Number(this.priceMax.value);
    if (min > max) {
      if (changed === "priceMin") {
        this.priceMax.value = min;
      } else {
        this.priceMin.value = max;
      }
    }
  }

  commitPrice(changed) {
    this.clampPrice(changed);
    this.paintPrice();
    this.onChange({ priceMin: Number(this.priceMin.value), priceMax: Number(this.priceMax.value), page: 1 });
  }

  paintPrice() {
    const [minOutput, maxOutput] = this.priceOutputs;
    minOutput.textContent = money(this.priceMin.value);
    maxOutput.textContent = money(this.priceMax.value);
  }

  renderCategories(categories, counts) {
    this.categories = categories;
    this.categoryList.innerHTML = categories
      .map(
        (item) => `<li class="filters__option">
          <input class="checkbox" id="category-${esc(item.slug)}" name="category" type="checkbox" value="${esc(item.slug)}">
          <label class="filters__label" for="category-${esc(item.slug)}">${esc(item.name)}</label>
          <span class="filters__count"><span class="u-visually-hidden">${t("courses.countLabel")}</span> ${number(counts[item.slug] ?? 0)}</span>
        </li>`
      )
      .join("");
    if (this.current) {
      this.syncCategories(this.current);
    }
  }

  syncCategories(state) {
    qsa("input", this.categoryList).forEach((input) => {
      input.checked = state.category.includes(input.value);
    });
  }

  sync(state) {
    this.current = state;
    if (document.activeElement !== this.search) {
      this.search.value = state.q;
    }
    this.sort.value = state.sort;
    this.syncCategories(state);
    qsa('input[name="level"]', this.form).forEach((input) => {
      input.checked = input.value === (state.level || "all");
    });
    qsa('input[name="rating"]', this.form).forEach((input) => {
      input.checked = input.value === state.rating;
    });
    this.priceMin.value = state.priceMin;
    this.priceMax.value = state.priceMax;
    this.paintPrice();
    this.renderChips(state);
  }

  chipsFor(state) {
    const chips = [];
    if (state.q) {
      chips.push({ token: "q", label: `“${state.q}”` });
    }
    state.category.forEach((slug) => {
      const item = this.categories.find((category) => category.slug === slug);
      chips.push({ token: `category:${slug}`, label: item?.name ?? slug });
    });
    if (state.level) {
      chips.push({ token: "level", label: t(`levels.${state.level}`) });
    }
    if (state.priceMin > DEFAULTS.priceMin || state.priceMax < DEFAULTS.priceMax) {
      chips.push({ token: "price", label: `${money(state.priceMin)}–${money(state.priceMax)}` });
    }
    if (state.rating) {
      chips.push({ token: "rating", label: t("courses.ratingUp", { rating: state.rating }) });
    }
    return chips;
  }

  renderChips(state) {
    const chips = this.chipsFor(state);
    this.chips.hidden = chips.length === 0;
    this.chipList.innerHTML = chips
      .map(
        (chip) => `<li class="active-filters__item">
          <button class="chip" type="button" data-remove="${esc(chip.token)}" aria-label="${esc(t("courses.removeFilter", { name: chip.label }))}">${esc(chip.label)}</button>
        </li>`
      )
      .join("");
    this.subtitle.hidden = !hasFilters(state);
    this.toggleCount.textContent = chips.length;
  }

  renderSummary({ page, limit, total }) {
    const from = total ? (page - 1) * limit + 1 : 0;
    const to = Math.min(page * limit, total);
    this.title.textContent = t("courses.showingRange", { from, to, total: number(total) });
    this.submit.textContent = t("courses.showResults", { count: number(total) });
  }

  renderSummaryText(text) {
    this.title.textContent = text;
  }
}
