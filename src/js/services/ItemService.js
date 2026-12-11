import { http } from "../api/http.js";
import { RequestCache, requestCache } from "../api/cache.js";

export class ItemService {
  constructor(resource, { client = http, cache = requestCache } = {}) {
    this.resource = resource;
    this.client = client;
    this.cache = cache;
  }

  async remember(key, loader) {
    const hit = this.cache.get(key);
    if (hit) {
      return hit;
    }
    const value = await loader();
    this.cache.set(key, value);
    return value;
  }

  getList(params = {}, { signal } = {}) {
    return this.remember(RequestCache.key(this.resource, params), async () => {
      const response = await this.client.get(this.resource, { params, signal });
      const total = Number(response.headers["x-total-count"] ?? response.data.length);
      return { items: response.data, total };
    });
  }

  getById(id, { signal } = {}) {
    return this.remember(`${this.resource}/${id}`, async () => {
      const { data } = await this.client.get(`${this.resource}/${id}`, { signal });
      return data;
    });
  }

  async create(payload) {
    const { data } = await this.client.post(this.resource, payload);
    this.cache.clear();
    return data;
  }

  async update(id, patch) {
    const { data } = await this.client.patch(`${this.resource}/${id}`, patch);
    this.cache.clear();
    return data;
  }
}
