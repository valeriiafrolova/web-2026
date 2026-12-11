import { StatusBox } from "../components/StatusBox.js";
import { SITE_NAME } from "../core/config.js";
import { t } from "../core/i18n.js";
import { qs } from "../core/utils.js";
import { CourseService } from "../services/CourseService.js";
import { EnrollmentService } from "../services/EnrollmentService.js";
import { esc, money, number } from "../utils/format.js";
import { topicImageInner } from "../utils/topicImage.js";
import { FormView } from "../views/FormView.js";

export default class EnrollmentController {
  constructor() {
    this.courses = new CourseService();
    this.course = null;
    this.promo = null;
    this.courseId = Number(new URLSearchParams(window.location.search).get("course")) || 1;
    this.status = new StatusBox(qs("#status"));
    this.errorBox = qs("#course-error");
    this.form = new FormView(qs("#enroll-form"), {
      service: new EnrollmentService(),
      mapValues: (values) => this.payload(values)
    });
    this.form.setEnabled(false);
    this.promoForm = qs("#promo-form");
    this.promoMessage = qs("#promo-message");
    this.promoForm.addEventListener("submit", (event) => this.applyPromo(event));
    this.errorBox.addEventListener("click", (event) => {
      if (event.target.closest('[data-action="retry"]')) {
        this.load();
      }
    });
  }

  mount() {
    return this.load();
  }

  async load() {
    this.errorBox.hidden = true;
    try {
      this.course = await this.courses.getById(this.courseId);
      this.render();
      this.form.setEnabled(true);
    } catch (error) {
      this.showError(error);
    }
  }

  showError(error) {
    const missing = error.status === 404;
    this.errorBox.innerHTML = `<p class="state__title">${t(missing ? "states.courseNotFoundTitle" : "states.errorTitle")}</p>
      <p class="state__text">${esc(missing ? t("states.courseNotFoundText") : error.message)}</p>
      ${missing ? `<a class="button button--outline state__action" href="courses.html#/list">${t("states.backToCourses")}</a>` : `<button class="button button--outline state__action" type="button" data-action="retry">${t("states.retry")}</button>`}`;
    this.errorBox.hidden = false;
  }

  payload(values) {
    return {
      courseId: this.course.id,
      firstName: values.firstName.trim(),
      lastName: values.lastName.trim(),
      email: values.email.trim(),
      phone: (values.phone ?? "").trim(),
      newsletter: values.newsletter === "yes",
      agreeTerms: values.agreeTerms === "yes",
      promoCode: this.promo?.code ?? "",
      total: this.total()
    };
  }

  discount() {
    return Math.max(0, this.course.oldPrice - this.course.price);
  }

  promoAmount() {
    return this.promo ? Math.round((this.course.price * this.promo.percent) / 100) : 0;
  }

  total() {
    return this.course.price - this.promoAmount();
  }

  bind(name) {
    return qs(`[data-bind="${name}"]`);
  }

  render() {
    const course = this.course;
    document.title = t("meta.enrollment.title", { course: course.title, site: SITE_NAME });
    qs('meta[name="description"]').setAttribute("content", t("meta.enrollment.description", { course: course.title }));

    this.bind("title").textContent = t("enrollment.title", { course: course.title });
    const crumb = this.bind("crumb");
    crumb.textContent = course.title;
    crumb.href = `course-details.html#/item/${course.id}`;
    this.bind("step-course").textContent = course.title;
    this.bind("back-link").href = `course-details.html#/item/${course.id}`;

    const hidden = qs('input[name="courseId"]');
    hidden.defaultValue = String(course.id);
    hidden.value = String(course.id);

    this.bind("media").innerHTML = topicImageInner(course.image, { className: "summary__media", sizes: "108px" });
    this.bind("course-title").textContent = course.title;
    this.bind("course-meta").textContent = `${course.instructorName} · ${t("courseCard.lessons", { count: course.lessonsCount })}`;
    this.renderLines();
  }

  renderLines() {
    const line = (type, label, value) => `<div class="summary__line summary__line--${type}">
      <dt class="summary__label">${esc(label)}</dt>
      <dd class="summary__value">${value}</dd>
    </div>`;
    const lines = [line("base", t("enrollment.lines.base"), money(this.course.oldPrice))];
    if (this.discount()) {
      lines.push(line("discount", t("enrollment.lines.discount"), `−${money(this.discount())}`));
    }
    if (this.promo) {
      lines.push(line("discount", t("enrollment.lines.promo", { code: this.promo.code }), `−${money(this.promoAmount())}`));
    }
    lines.push(line("total", t("enrollment.total"), `<data value="${this.total()}">${money(this.total())}</data>`));
    this.bind("lines").innerHTML = lines.join("");
  }

  setPromoMessage(text, state) {
    this.promoMessage.textContent = text;
    this.promoMessage.dataset.state = state;
  }

  async applyPromo(event) {
    event.preventDefault();
    const input = qs("#promo-code");
    const code = input.value.trim();
    if (!this.course) {
      return;
    }
    if (!code) {
      this.setPromoMessage(t("form.required"), "error");
      input.focus();
      return;
    }
    try {
      const promo = await this.courses.findPromo(code);
      this.promo = promo;
      this.renderLines();
      this.setPromoMessage(
        promo ? t("enrollment.promoApplied", { percent: number(promo.percent) }) : t("enrollment.promoInvalid"),
        promo ? "success" : "error"
      );
    } catch (error) {
      this.setPromoMessage(error.message, "error");
    }
  }
}
