import { t } from "../core/i18n.js";
import { clipMinutes, duration, esc, initials, money, monthYear, number, stars } from "../utils/format.js";
import { topicImage } from "../utils/topicImage.js";

const HERO_SIZES = "(min-width: 1280px) 352px, (min-width: 768px) 50vw, calc(100vw - 32px)";

export class DetailsView {
  constructor(root, { onRetry } = {}) {
    this.root = root;
    this.onRetry = onRetry;
    this.root.addEventListener("click", (event) => {
      if (event.target.closest('[data-action="retry"]')) {
        this.onRetry?.();
      }
    });
  }

  renderLoading() {
    this.root.setAttribute("aria-busy", "true");
    this.root.innerHTML = `<div class="course-skeleton" role="status">
      <span class="u-visually-hidden">${t("states.loadingCourse")}</span>
      <div class="skeleton skeleton--hero" aria-hidden="true"></div>
      <div class="course-skeleton__body" aria-hidden="true">
        <div class="skeleton skeleton--title"></div>
        <div class="skeleton skeleton--line"></div>
        <div class="skeleton skeleton--line skeleton--short"></div>
      </div>
    </div>`;
  }

  renderError(message) {
    this.root.setAttribute("aria-busy", "false");
    this.root.innerHTML = `<div class="state state--page state--error" role="alert">
      <p class="state__title">${t("states.errorTitle")}</p>
      <p class="state__text">${esc(message)}</p>
      <button class="button button--outline state__action" type="button" data-action="retry">${t("states.retry")}</button>
    </div>`;
  }

  renderNotFound() {
    this.root.setAttribute("aria-busy", "false");
    this.root.innerHTML = `<div class="state state--page" role="alert">
      <p class="state__title">${t("states.courseNotFoundTitle")}</p>
      <p class="state__text">${t("states.courseNotFoundText")}</p>
      <a class="button button--outline state__action" href="courses.html#/list">${t("states.backToCourses")}</a>
    </div>`;
  }

  modulesTotals(modules) {
    const lessons = modules.flatMap((module) => module.lessons);
    return { count: modules.length, minutes: lessons.reduce((sum, lesson) => sum + clipMinutes(lesson.duration), 0) };
  }

  render({ course, category, instructor, modules, reviews }) {
    this.root.setAttribute("aria-busy", "false");
    const totals = this.modulesTotals(modules);
    this.root.innerHTML = `
      <article class="course" aria-labelledby="course-title">
        ${this.heroTemplate(course, category, instructor)}
        <div class="course__layout">
          ${this.pricingTemplate(course)}
          <div class="course__content">
            ${this.tabsTemplate(course.id)}
            ${this.learnTemplate(course)}
            ${this.curriculumTemplate(course, modules, totals)}
            ${this.instructorTemplate(instructor)}
            ${this.reviewsTemplate(course, reviews)}
          </div>
        </div>
      </article>
      <section class="related" aria-labelledby="related-title">
        <header class="section-header related__header">
          <p class="section-header__eyebrow">${t("courseDetails.keepLearning")}</p>
          <h2 class="section-header__title" id="related-title">${t("courseDetails.relatedCourses")}</h2>
          <a class="section-header__link" href="courses.html#/list">${t("common.viewAllCourses")}</a>
        </header>
        <ul class="card-list related__list" id="related-list" aria-busy="true"></ul>
      </section>`;
    this.fillHelp();
  }

  fillHelp() {
    const template = document.querySelector("#help-template");
    const slot = this.root.querySelector('[data-slot="help"]');
    if (template && slot) {
      slot.replaceWith(template.content.cloneNode(true));
    }
  }

  heroTemplate(course, category, instructor) {
    const updated = monthYear(course.updatedAt);
    const levelBadge = `<li class="badge badge--${esc(course.level)}">${t(`levels.${course.level}`)}</li>`;
    const bestseller = course.bestseller ? `<li class="badge badge--bestseller">${t("courseDetails.bestseller")}</li>` : "";
    return `<header class="course-hero">
      <div class="course-hero__inner">
        <nav class="breadcrumbs course-hero__breadcrumbs" aria-label="${t("breadcrumbs.label")}">
          <ol class="breadcrumbs__list">
            <li class="breadcrumbs__item"><a class="breadcrumbs__link" href="index.html">${t("common.home")}</a></li>
            <li class="breadcrumbs__item"><a class="breadcrumbs__link" href="courses.html#/list">${t("common.courses")}</a></li>
            <li class="breadcrumbs__item"><a class="breadcrumbs__link" href="courses.html?category=${esc(category.slug)}#/list">${esc(category.name)}</a></li>
            <li class="breadcrumbs__item"><span class="breadcrumbs__current" aria-current="page">${esc(course.title)}</span></li>
          </ol>
        </nav>
        <div class="course-hero__content">
          <ul class="course-hero__badges" aria-label="${t("courseDetails.courseTags")}">
            <li class="badge badge--outline">${esc(category.name)}</li>
            ${levelBadge}${bestseller}
          </ul>
          <h1 class="course-hero__title" id="course-title">${esc(course.title)}</h1>
          <p class="course-hero__text">${esc(course.headline)}</p>
          <dl class="course-hero__meta">
            <div class="course-hero__meta-item course-hero__meta-item--rating">
              <dt class="u-visually-hidden">${t("common.rating")}</dt>
              <dd><span class="course-hero__stars" aria-hidden="true">${stars(5)}</span> ${course.rating} <span class="u-visually-hidden">${t("courseDetails.outOf5")}</span></dd>
            </div>
            <div class="course-hero__meta-item">
              <dt class="u-visually-hidden">${t("common.reviews")}</dt>
              <dd>${t("courseDetails.reviewsCountParens", { count: number(course.reviewsCount) })}</dd>
            </div>
            <div class="course-hero__meta-item course-hero__meta-item--students">
              <dt class="u-visually-hidden">${t("common.students")}</dt>
              <dd>${t("courseDetails.studentsCount", { count: number(course.studentsCount) })}</dd>
            </div>
            <div class="course-hero__meta-item course-hero__meta-item--updated">
              <dt class="u-visually-hidden">${t("courseDetails.lastUpdated")}</dt>
              <dd><span>${t("courseDetails.updated")}</span> <time datetime="${updated.iso}">${updated.label}</time></dd>
            </div>
          </dl>
          <p class="course-hero__author">
            <span class="avatar" aria-hidden="true">${esc(initials(instructor.name))}</span>
            <span class="course-hero__author-text">
              <span>${t("courseDetails.createdBy")}</span> <a class="course-hero__author-link" href="#/item/${course.id}" data-scroll-to="instructor">${esc(instructor.name)}</a>
              <span class="course-hero__author-role">${esc(instructor.title.split(" · ")[0])}</span>
            </span>
          </p>
        </div>
        <div class="course-hero__preview">
          ${topicImage(course.image, { className: "course-hero__media", sizes: HERO_SIZES, alt: t("courseDetails.heroImageAlt", { title: course.title }), loading: "eager" })}
          <button class="course-hero__preview-button" type="button">${t("courseDetails.previewThisCourse")}</button>
        </div>
      </div>
    </header>`;
  }

  pricingTemplate(course) {
    const includes = [
      t("courseDetails.includes.video", { count: course.durationHours }),
      t("courseDetails.includes.lessons", { lessons: course.lessonsCount, projects: course.practiceProjects }),
      t("courseDetails.includes.certificate"),
      t("courseDetails.includes.lifetime"),
      t("courseDetails.includes.mentor")
    ];
    return `<aside class="pricing course__aside" aria-labelledby="pricing-title">
      <div class="pricing__card">
        <h2 class="u-visually-hidden" id="pricing-title">${t("courseDetails.priceAndEnrollment")}</h2>
        <p class="pricing__price">
          <span class="u-visually-hidden">${t("courseDetails.currentPrice")}</span>
          <data class="pricing__current" value="${course.price}">${money(course.price)}</data>
          <span class="u-visually-hidden">${t("courseDetails.originalPrice")}</span>
          <del class="pricing__old">${money(course.oldPrice)}</del>
          <span class="badge badge--success pricing__discount">${t("courseDetails.discountOff", { percent: course.discount })}</span>
        </p>
        <p class="pricing__deadline">${t("courseDetails.earlyBird", { days: course.earlyBirdDays })}</p>
        <a class="button button--primary pricing__enroll" href="enrollment.html?course=${course.id}">${t("courseDetails.enrollNow")}</a>
        <button class="button button--outline pricing__wishlist" type="button" data-action="wishlist" aria-pressed="false">${t("courseDetails.addToWishlist")}</button>
        <p class="pricing__guarantee">${t("courseDetails.moneyBackGuarantee")}</p>
        <h3 class="pricing__subtitle">${t("courseDetails.thisCourseIncludes")}</h3>
        <ul class="pricing__includes">
          ${includes.map((item, index) => `<li class="pricing__include pricing__include--${index + 1}">${esc(item)}</li>`).join("")}
        </ul>
      </div>
      <div data-slot="help"></div>
    </aside>`;
  }

  tabsTemplate(courseId) {
    const tabs = [
      ["overview", "courseDetails.overview"],
      ["curriculum", "courseDetails.curriculum"],
      ["instructor", "common.instructor"],
      ["reviews", "common.reviews"]
    ];
    return `<nav class="tabs course__tabs" aria-label="${t("courseDetails.courseSections")}">
      <ul class="tabs__list">
        ${tabs
          .map(
            ([section, key], index) => `<li class="tabs__item"><a class="tabs__link${index ? "" : " tabs__link--active"}" href="#/item/${courseId}" data-scroll-to="${section}"${index ? "" : ' aria-current="true"'}>${t(key)}</a></li>`
          )
          .join("")}
      </ul>
    </nav>`;
  }

  learnTemplate(course) {
    return `<section class="learn" id="overview" aria-labelledby="learn-title">
      <h2 class="learn__title" id="learn-title">${t("courseDetails.whatYoullLearn")}</h2>
      <ul class="learn__list">
        ${course.learn.map((item) => `<li class="learn__item">${esc(item)}</li>`).join("")}
      </ul>
    </section>`;
  }

  curriculumTemplate(course, modules, totals) {
    return `<section class="curriculum" id="curriculum" aria-labelledby="curriculum-title">
      <header class="curriculum__header">
        <h2 class="curriculum__title" id="curriculum-title">${t("courseDetails.courseCurriculum")}</h2>
        <p class="curriculum__totals">${t("courseDetails.totals", { modules: totals.count, lessons: course.lessonsCount, duration: `${duration(totals.minutes)} ${t("courseDetails.totalSuffix")}` })}</p>
      </header>
      <ol class="curriculum__modules">
        ${modules.map((module, index) => this.moduleTemplate(module, index === 0)).join("")}
      </ol>
    </section>`;
  }

  moduleTemplate(module, open) {
    const minutes = module.lessons.reduce((sum, lesson) => sum + clipMinutes(lesson.duration), 0);
    const meta = module.lessons.length
      ? t("courseDetails.moduleMeta", { count: module.lessons.length, duration: duration(minutes) })
      : t("courseDetails.projectMeta");
    const body = module.lessons.length
      ? `<table class="lessons module__lessons">
          <caption class="u-visually-hidden">${t("courseDetails.moduleLessons", { module: module.label })}</caption>
          <thead class="u-visually-hidden">
            <tr>
              <th scope="col">${t("courseDetails.lesson")}</th>
              <th scope="col">${t("courseDetails.access")}</th>
              <th scope="col">${t("courseDetails.duration")}</th>
            </tr>
          </thead>
          <tbody>
            ${module.lessons.map((lesson) => this.lessonTemplate(lesson)).join("")}
          </tbody>
        </table>`
      : `<p class="module__description">${esc(module.summary)}</p>`;
    return `<li class="curriculum__module">
      <details class="module"${open ? " open" : ""}>
        <summary class="module__summary">
          <h3 class="module__title">${esc(module.label)} · ${esc(module.title)}</h3>
          <span class="module__meta">${meta}</span>
        </summary>
        ${body}
      </details>
    </li>`;
  }

  lessonTemplate(lesson) {
    const access = lesson.preview
      ? `<button class="badge badge--soft lessons__preview" type="button"><span>${t("courseDetails.preview")}</span><span class="u-visually-hidden">: ${esc(lesson.title)}</span></button>`
      : `<span class="u-visually-hidden">${t("courseDetails.enrolledStudentsOnly")}</span>`;
    return `<tr class="lessons__row">
      <th class="lessons__title" scope="row">${esc(lesson.title)}</th>
      <td class="lessons__access">${access}</td>
      <td class="lessons__duration"><time datetime="${esc(lesson.iso)}">${esc(lesson.duration)}</time></td>
    </tr>`;
  }

  instructorTemplate(instructor) {
    const [role, experience] = instructor.title.split(" · ");
    return `<section class="instructor" id="instructor" aria-labelledby="instructor-title">
      <h2 class="instructor__heading" id="instructor-title">${t("courseDetails.yourInstructor")}</h2>
      <div class="instructor__card">
        <span class="avatar avatar--lg instructor__avatar" aria-hidden="true">${esc(initials(instructor.name))}</span>
        <h3 class="instructor__name">${esc(instructor.name)}</h3>
        <p class="instructor__title">${esc(role)}${experience ? ` · ${esc(experience)}` : ""}</p>
        <dl class="instructor__stats">
          <div class="instructor__stat instructor__stat--rating">
            <dt class="u-visually-hidden">${t("courseDetails.instructorRating")}</dt>
            <dd>${t("courseDetails.ratingValue", { rating: instructor.rating })}</dd>
          </div>
          <div class="instructor__stat instructor__stat--students">
            <dt class="u-visually-hidden">${t("common.students")}</dt>
            <dd>${t("courseDetails.studentsCount", { count: number(instructor.studentsCount) })}</dd>
          </div>
          <div class="instructor__stat instructor__stat--courses">
            <dt class="u-visually-hidden">${t("common.courses")}</dt>
            <dd>${t("courseDetails.coursesCount", { count: instructor.coursesCount })}</dd>
          </div>
        </dl>
        <p class="instructor__bio">${esc(instructor.bio)}</p>
      </div>
    </section>`;
  }

  reviewsTemplate(course, reviews) {
    const rows = course.ratingBreakdown
      .map(
        (percent, index) => `<tr class="rating-table__row">
          <th class="rating-table__stars" scope="row">${5 - index} <span class="u-visually-hidden">${t("courseDetails.starsHidden")}</span><span aria-hidden="true">★</span></th>
          <td class="rating-table__bar"><meter class="rating-table__meter" min="0" max="100" value="${percent}">${percent}%</meter></td>
          <td class="rating-table__percent">${percent}%</td>
        </tr>`
      )
      .join("");
    return `<section class="reviews" id="reviews" aria-labelledby="reviews-title">
      <h2 class="reviews__title" id="reviews-title">${t("courseDetails.studentReviews")}</h2>
      <div class="reviews__summary">
        <p class="reviews__score">
          <span class="reviews__average">${course.rating}</span>
          <span class="reviews__stars" aria-hidden="true">${stars(5)}</span>
          <span class="reviews__count">${t("courseDetails.reviewsCount", { count: number(course.reviewsCount) })}</span>
        </p>
        <table class="rating-table reviews__breakdown">
          <caption class="u-visually-hidden">${t("courseDetails.ratingDistribution")}</caption>
          <thead class="u-visually-hidden">
            <tr>
              <th scope="col">${t("courseDetails.stars")}</th>
              <th scope="col">${t("courseDetails.shareOfReviews")}</th>
              <th scope="col">${t("courseDetails.percent")}</th>
            </tr>
          </thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
      <ul class="reviews__list">
        ${reviews.map((review) => this.reviewTemplate(review, course)).join("")}
      </ul>
    </section>`;
  }

  reviewTemplate(review, course) {
    return `<li class="reviews__item">
      <article class="testimonial reviews__testimonial">
        <p class="testimonial__rating"><span class="u-visually-hidden">${t("testimonial.rated", { rating: review.rating })}</span><span class="testimonial__stars" aria-hidden="true">${stars(review.rating)}</span></p>
        <blockquote class="testimonial__quote"><p>“${esc(review.text)}”</p></blockquote>
        <footer class="testimonial__author">
          <span class="avatar testimonial__avatar" aria-hidden="true">${esc(review.initials)}</span>
          <h3 class="testimonial__name">${esc(review.author)}</h3>
          <p class="testimonial__course">${esc(course.title)}</p>
        </footer>
      </article>
    </li>`;
  }
}
