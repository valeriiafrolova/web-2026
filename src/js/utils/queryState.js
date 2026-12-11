import { SORTS, PRICE_RANGE } from "../services/CourseService.js";

export const LEVELS = ["beginner", "intermediate", "advanced"];
export const RATINGS = ["4.5", "4"];

export const DEFAULTS = {
  q: "",
  category: [],
  level: "",
  priceMin: PRICE_RANGE.min,
  priceMax: PRICE_RANGE.max,
  rating: "",
  sort: "popular",
  page: 1,
  limit: 9
};

const clampNumber = (value, fallback) => {
  if (value === null || value === "") {
    return fallback;
  }
  const number = Number(value);
  if (!Number.isFinite(number)) {
    return fallback;
  }
  return Math.min(PRICE_RANGE.max, Math.max(PRICE_RANGE.min, Math.round(number)));
};

export function readState(search = window.location.search) {
  const params = new URLSearchParams(search);
  const page = Math.floor(Number(params.get("page")));
  const priceMin = clampNumber(params.get("priceMin"), DEFAULTS.priceMin);
  const priceMax = clampNumber(params.get("priceMax"), DEFAULTS.priceMax);
  const sort = params.get("sort");
  const level = params.get("level");
  const rating = params.get("rating");
  return {
    ...DEFAULTS,
    q: (params.get("q") ?? "").trim().slice(0, 80),
    category: (params.get("category") ?? "").split(",").filter(Boolean),
    level: LEVELS.includes(level) ? level : DEFAULTS.level,
    priceMin: Math.min(priceMin, priceMax),
    priceMax: Math.max(priceMin, priceMax),
    rating: RATINGS.includes(rating) ? rating : DEFAULTS.rating,
    sort: sort in SORTS ? sort : DEFAULTS.sort,
    page: page > 0 ? page : DEFAULTS.page
  };
}

export function stateToSearch(state) {
  const params = new URLSearchParams();
  Object.entries(state).forEach(([key, value]) => {
    if (key === "limit") {
      return;
    }
    const serialized = Array.isArray(value) ? value.join(",") : value;
    const fallback = Array.isArray(DEFAULTS[key]) ? DEFAULTS[key].join(",") : DEFAULTS[key];
    if (serialized !== "" && serialized !== fallback) {
      params.set(key, serialized);
    }
  });
  return params.toString().replace(/%2C/g, ",");
}

export function writeState(state, { replace = false } = {}) {
  const search = stateToSearch(state);
  const url = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
  if (replace) {
    window.history.replaceState(state, "", url);
  } else {
    window.history.pushState(state, "", url);
  }
}

export function hasFilters(state) {
  return Boolean(
    state.q ||
      state.category.length ||
      state.level ||
      state.rating ||
      state.priceMin > DEFAULTS.priceMin ||
      state.priceMax < DEFAULTS.priceMax
  );
}
