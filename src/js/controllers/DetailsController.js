import { HttpClient } from "../api/http.js";
import { LikeController } from "../components/LikeController.js";
import { StatusBox } from "../components/StatusBox.js";
import { focusHeading } from "../core/a11y.js";
import { SITE_NAME } from "../core/config.js";
import { t } from "../core/i18n.js";
import { qs, qsa } from "../core/utils.js";
import { HashRouter } from "../router/HashRouter.js";
import { CourseService } from "../services/CourseService.js";
import { wishlistStore } from "../utils/idStore.js";
import { DetailsView } from "../views/DetailsView.js";
import { ListView } from "../views/ListView.js";

export default class DetailsController {
  constructor() {
    this.service = new CourseService();
    this.root = qs("#course-root");
    this.status = new StatusBox(qs("#status"));
    this.requestId = 0;
    this.currentId = null;
    this.view = new DetailsView(this.root, { onRetry: () => this.show(String(this.currentId)) });
    this.router = new HashRouter(
      [
        { path: "/item/:id", handler: (id) => this.show(id) },
        { path: "/list", handler: () => window.location.replace("courses.html#/list") }
      ],
      { notFound: () => this.view.renderNotFound(), defaultPath: "/item/1" }
    );
  }

  mount() {
    this.root.addEventListener("click", (event) => this.handleClick(event));
    return this.router.start();
  }

  async show(rawId) {
    if (!/^\d+$/.test(rawId)) {
      this.view.renderNotFound();
      return;
    }
    const id = Number(rawId);
    this.currentId = id;
    const requestId = ++this.requestId;
    this.view.renderLoading();
    window.scrollTo(0, 0);

    try {
      const course = await this.service.getById(id);
      const [categories, instructor, modules, reviews] = await Promise.all([
        this.service.getCategories(),
        this.service.getInstructor(course.instructorId),
        this.service.getModules(id),
        this.service.getReviews(id)
      ]);
      if (requestId !== this.requestId) {
        return;
      }
      const category = categories.find((item) => item.id === course.categoryId);
      this.view.render({ course, category, instructor, modules, reviews });
      this.updateMeta(course, category, instructor);
      this.syncWishlist(course.id);
      focusHeading(qs("#course-title", this.root));
      this.loadRelated(course, categories);
    } catch (error) {
      if (HttpClient.isCanceled(error) || requestId !== this.requestId) {
        return;
      }
      if (error.status === 404) {
        this.view.renderNotFound();
      } else {
        this.view.renderError(error.message);
      }
    }
  }

  async loadRelated(course, categories) {
    const list = qs("#related-list", this.root);
    const listView = new ListView(list, { onRetry: () => this.loadRelated(course, categories) });
    this.likes = new LikeController(list, { service: this.service, status: this.status });
    listView.renderLoading(3);
    try {
      const items = await this.service.getRelated(course);
      listView.render(items, { categories: new Map(categories.map((item) => [item.id, item.name])) });
    } catch (error) {
      listView.renderError(error.message);
    }
  }

  updateMeta(course, category, instructor) {
    document.title = t("meta.courseDetails.title", { course: course.title, site: SITE_NAME });
    qs('meta[name="description"]').setAttribute("content", course.summary);

    let script = qs("#course-jsonld");
    if (!script) {
      script = document.createElement("script");
      script.id = "course-jsonld";
      script.type = "application/ld+json";
      document.head.append(script);
    }
    script.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Course",
      name: course.title,
      description: course.headline,
      courseCode: course.slug,
      inLanguage: "en",
      educationalLevel: course.level,
      about: category.name,
      provider: { "@type": "Organization", name: SITE_NAME },
      instructor: { "@type": "Person", name: instructor.name, jobTitle: instructor.title.split(" · ")[0] },
      aggregateRating: { "@type": "AggregateRating", ratingValue: course.rating, bestRating: 5, reviewCount: course.reviewsCount },
      offers: { "@type": "Offer", category: "Paid", price: course.price, priceCurrency: "USD", availability: "https://schema.org/InStock" },
      hasCourseInstance: {
        "@type": "CourseInstance",
        courseMode: "Online",
        courseWorkload: `PT${course.durationHours}H`,
        instructor: { "@type": "Person", name: instructor.name }
      }
    });
  }

  syncWishlist(id) {
    const button = qs('[data-action="wishlist"]', this.root);
    if (button) {
      this.paintWishlist(button, wishlistStore.has(id));
    }
  }

  paintWishlist(button, active) {
    button.setAttribute("aria-pressed", String(active));
    button.textContent = t(active ? "courseDetails.inWishlist" : "courseDetails.addToWishlist");
  }

  handleClick(event) {
    const tab = event.target.closest("[data-scroll-to]");
    if (tab) {
      event.preventDefault();
      this.scrollToSection(tab.dataset.scrollTo);
      return;
    }
    const wishlist = event.target.closest('[data-action="wishlist"]');
    if (wishlist) {
      const active = wishlist.getAttribute("aria-pressed") !== "true";
      wishlistStore.set(this.currentId, active);
      this.paintWishlist(wishlist, active);
    }
  }

  scrollToSection(id) {
    const target = qs(`#${id}`, this.root);
    if (!target) {
      return;
    }
    const smooth = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    target.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    target.setAttribute("tabindex", "-1");
    target.focus({ preventScroll: true });
    qsa(".tabs__link", this.root).forEach((link) => {
      const active = link.dataset.scrollTo === id;
      link.classList.toggle("tabs__link--active", active);
      if (active) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }
}
