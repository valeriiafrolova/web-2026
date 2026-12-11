import { HttpClient } from "../api/http.js";
import { LikeController } from "../components/LikeController.js";
import { Paginator } from "../components/Paginator.js";
import { StatusBox } from "../components/StatusBox.js";
import { focusHeading } from "../core/a11y.js";
import { t } from "../core/i18n.js";
import { qs } from "../core/utils.js";
import { HashRouter } from "../router/HashRouter.js";
import { CourseService } from "../services/CourseService.js";
import { hasFilters, readState, writeState } from "../utils/queryState.js";
import { FiltersView } from "../views/FiltersView.js";
import { ListView } from "../views/ListView.js";

export default class CatalogController {
  constructor() {
    this.service = new CourseService();
    this.state = readState();
    this.requestId = 0;
    this.abort = null;
    this.categoryNames = new Map();
    this.listRoot = qs("#course-list");
    this.pagination = qs("#course-pagination");

    this.listView = new ListView(this.listRoot, {
      onRetry: () => this.load(),
      onClear: () => this.update(this.filters.clearedState())
    });
    this.paginator = new Paginator(this.pagination, { onChange: (page) => this.update({ page }, { focus: true }) });
    this.filters = new FiltersView(qs(".catalog"), { onChange: (patch) => this.update(patch) });
    this.likes = new LikeController(this.listRoot, { service: this.service, status: new StatusBox(qs("#status")) });
    this.router = new HashRouter(
      [
        { path: "/list", handler: () => this.show() },
        { path: "/item/:id", handler: (id) => window.location.replace(`course-details.html#/item/${id}`) }
      ],
      { notFound: () => this.showNotFound(), defaultPath: "/list" }
    );
  }

  mount() {
    window.addEventListener("popstate", () => this.show());
    return this.router.start();
  }

  show() {
    this.state = readState();
    this.filters.sync(this.state);
    return this.load();
  }

  showNotFound() {
    this.abort?.abort();
    this.requestId += 1;
    this.listView.renderNotFound();
    this.filters.renderSummaryText(t("states.notFoundTitle"));
    this.paginator.render({ page: 1, total: 0, limit: this.state.limit });
  }

  update(patch, { focus = false } = {}) {
    this.state = { ...this.state, ...patch };
    writeState(this.state);
    this.filters.sync(this.state);
    return this.load({ focus });
  }

  async ensureCategories() {
    if (this.categoryNames.size) {
      return;
    }
    const [categories, counts] = await Promise.all([this.service.getCategories(), this.service.getCategoryCounts()]);
    this.categoryNames = new Map(categories.map((item) => [item.id, item.name]));
    this.filters.renderCategories(categories, counts);
  }

  async load({ focus = false } = {}) {
    this.abort?.abort();
    this.abort = new AbortController();
    const { signal } = this.abort;
    const requestId = ++this.requestId;
    const { page, limit } = this.state;

    this.listView.renderLoading(limit);
    this.filters.renderSummaryText(t("states.loading"));

    try {
      const [result] = await Promise.all([this.service.getCourses(this.state, { signal }), this.ensureCategories()]);
      if (requestId !== this.requestId) {
        return;
      }

      const pages = Math.ceil(result.total / limit);
      if (result.total && page > pages) {
        this.state = { ...this.state, page: pages };
        writeState(this.state, { replace: true });
        this.filters.sync(this.state);
        await this.load({ focus });
        return;
      }

      this.listView.render(result.items, { categories: this.categoryNames, clearable: hasFilters(this.state) });
      this.filters.renderSummary(result);
      this.paginator.render(result);
      if (focus) {
        focusHeading(this.filters.title);
      }
    } catch (error) {
      if (HttpClient.isCanceled(error) || requestId !== this.requestId) {
        return;
      }
      this.listView.renderError(error.message);
      this.filters.renderSummaryText(t("states.errorTitle"));
      this.paginator.render({ page: 1, total: 0, limit });
    }
  }
}
