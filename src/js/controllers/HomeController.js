import { LikeController } from "../components/LikeController.js";
import { StatusBox } from "../components/StatusBox.js";
import { qs } from "../core/utils.js";
import { CourseService } from "../services/CourseService.js";
import { DEFAULTS } from "../utils/queryState.js";
import { ListView } from "../views/ListView.js";

export default class HomeController {
  constructor() {
    this.service = new CourseService();
    this.root = qs("#popular-list");
    this.listView = new ListView(this.root, { onRetry: () => this.load() });
    this.likes = new LikeController(this.root, { service: this.service, status: new StatusBox(qs("#status")) });
  }

  mount() {
    return this.load();
  }

  async load() {
    this.listView.renderLoading(3);
    try {
      const [{ items }, categories] = await Promise.all([
        this.service.getCourses({ ...DEFAULTS, limit: 3 }),
        this.service.getCategories()
      ]);
      this.listView.render(items, { categories: new Map(categories.map((item) => [item.id, item.name])) });
    } catch (error) {
      this.listView.renderError(error.message);
    }
  }
}
