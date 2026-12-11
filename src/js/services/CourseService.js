import { endpoints } from "../api/endpoints.js";
import { ItemService } from "./ItemService.js";

export const SORTS = {
  popular: { field: "likes,id", order: "desc,asc" },
  rating: { field: "rating,likes,id", order: "desc,desc,asc" },
  newest: { field: "publishedAt,id", order: "desc,asc" },
  "price-asc": { field: "price,id", order: "asc,asc" },
  "price-desc": { field: "price,id", order: "desc,asc" }
};

export const PRICE_RANGE = { min: 0, max: 200 };

export class CourseService extends ItemService {
  constructor(options) {
    super(endpoints.courses, options);
  }

  async getCategories() {
    return this.remember(endpoints.categories, async () => {
      const { data } = await this.client.get(endpoints.categories);
      return data;
    });
  }

  async buildParams(state) {
    const sort = SORTS[state.sort] ?? SORTS.popular;
    const params = {
      _page: state.page,
      _limit: state.limit,
      _sort: sort.field,
      _order: sort.order
    };
    if (state.q) {
      params.q = state.q;
    }
    if (state.category.length) {
      const categories = await this.getCategories();
      const ids = categories.filter((item) => state.category.includes(item.slug)).map((item) => item.id);
      params.categoryId = ids.length ? ids : [0];
    }
    if (state.level) {
      params.level = state.level;
    }
    if (state.priceMin > PRICE_RANGE.min) {
      params.price_gte = state.priceMin;
    }
    if (state.priceMax < PRICE_RANGE.max) {
      params.price_lte = state.priceMax;
    }
    if (state.rating) {
      params.rating_gte = state.rating;
    }
    return params;
  }

  async getCourses(state, { signal } = {}) {
    const params = await this.buildParams(state);
    const { items, total } = await this.getList(params, { signal });
    return { items, total, page: state.page, limit: state.limit };
  }

  async getCategoryCounts() {
    const categories = await this.getCategories();
    const totals = await Promise.all(
      categories.map(async (item) => {
        const { total } = await this.getList({ categoryId: item.id, _limit: 1 });
        return [item.slug, total];
      })
    );
    return Object.fromEntries(totals);
  }

  async getRelated(course, limit = 3) {
    const { items } = await this.getList({
      categoryId: course.categoryId,
      id_ne: course.id,
      _limit: limit,
      _sort: "likes,id",
      _order: "desc,asc"
    });
    return items;
  }

  async getInstructor(id) {
    return this.remember(endpoints.instructor(id), async () => {
      const { data } = await this.client.get(endpoints.instructor(id));
      return data;
    });
  }

  async getReviews(courseId, limit = 6) {
    const params = { _limit: limit, _sort: "date", _order: "desc" };
    return this.remember(`${endpoints.courseReviews(courseId)}?${limit}`, async () => {
      const { data } = await this.client.get(endpoints.courseReviews(courseId), { params });
      return data;
    });
  }

  async getModules(courseId) {
    return this.remember(endpoints.courseModules(courseId), async () => {
      const { data } = await this.client.get(endpoints.courseModules(courseId), {
        params: { _sort: "order", _order: "asc" }
      });
      return data;
    });
  }

  async findPromo(code) {
    const { data } = await this.client.get(endpoints.promos, { params: { code: code.toUpperCase() } });
    return data[0] ?? null;
  }

  setLikes(id, likes) {
    return this.update(id, { likes });
  }
}
