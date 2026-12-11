import{e as r,c as _,b as D,s as d,n as c,i as p,t as f,m,d as v,C as T,S as C,H as k}from"./topicImage-DEU8wXMi.js";import{L as I,a as S,w as b}from"./ListView-CLb2aRNp.js";import{t as s,q as n,f as x,a as L}from"./main-B_-trTnT.js";import{S as $}from"./config-DVwPRR9R.js";import{H as R}from"./HashRouter-Dr390jDY.js";const A="(min-width: 1280px) 352px, (min-width: 768px) 50vw, calc(100vw - 32px)";class H{constructor(e,{onRetry:t}={}){this.root=e,this.onRetry=t,this.root.addEventListener("click",i=>{var a;i.target.closest('[data-action="retry"]')&&((a=this.onRetry)==null||a.call(this))})}renderLoading(){this.root.setAttribute("aria-busy","true"),this.root.innerHTML=`<div class="course-skeleton" role="status">
      <span class="u-visually-hidden">${s("states.loadingCourse")}</span>
      <div class="skeleton skeleton--hero" aria-hidden="true"></div>
      <div class="course-skeleton__body" aria-hidden="true">
        <div class="skeleton skeleton--title"></div>
        <div class="skeleton skeleton--line"></div>
        <div class="skeleton skeleton--line skeleton--short"></div>
      </div>
    </div>`}renderError(e){this.root.setAttribute("aria-busy","false"),this.root.innerHTML=`<div class="state state--page state--error" role="alert">
      <p class="state__title">${s("states.errorTitle")}</p>
      <p class="state__text">${r(e)}</p>
      <button class="button button--outline state__action" type="button" data-action="retry">${s("states.retry")}</button>
    </div>`}renderNotFound(){this.root.setAttribute("aria-busy","false"),this.root.innerHTML=`<div class="state state--page" role="alert">
      <p class="state__title">${s("states.courseNotFoundTitle")}</p>
      <p class="state__text">${s("states.courseNotFoundText")}</p>
      <a class="button button--outline state__action" href="courses.html#/list">${s("states.backToCourses")}</a>
    </div>`}modulesTotals(e){const t=e.flatMap(i=>i.lessons);return{count:e.length,minutes:t.reduce((i,a)=>i+_(a.duration),0)}}render({course:e,category:t,instructor:i,modules:a,reviews:l}){this.root.setAttribute("aria-busy","false");const o=this.modulesTotals(a);this.root.innerHTML=`
      <article class="course" aria-labelledby="course-title">
        ${this.heroTemplate(e,t,i)}
        <div class="course__layout">
          ${this.pricingTemplate(e)}
          <div class="course__content">
            ${this.tabsTemplate(e.id)}
            ${this.learnTemplate(e)}
            ${this.curriculumTemplate(e,a,o)}
            ${this.instructorTemplate(i)}
            ${this.reviewsTemplate(e,l)}
          </div>
        </div>
      </article>
      <section class="related" aria-labelledby="related-title">
        <header class="section-header related__header">
          <p class="section-header__eyebrow">${s("courseDetails.keepLearning")}</p>
          <h2 class="section-header__title" id="related-title">${s("courseDetails.relatedCourses")}</h2>
          <a class="section-header__link" href="courses.html#/list">${s("common.viewAllCourses")}</a>
        </header>
        <ul class="card-list related__list" id="related-list" aria-busy="true"></ul>
      </section>`,this.fillHelp()}fillHelp(){const e=document.querySelector("#help-template"),t=this.root.querySelector('[data-slot="help"]');e&&t&&t.replaceWith(e.content.cloneNode(!0))}heroTemplate(e,t,i){const a=D(e.updatedAt),l=`<li class="badge badge--${r(e.level)}">${s(`levels.${e.level}`)}</li>`,o=e.bestseller?`<li class="badge badge--bestseller">${s("courseDetails.bestseller")}</li>`:"";return`<header class="course-hero">
      <div class="course-hero__inner">
        <nav class="breadcrumbs course-hero__breadcrumbs" aria-label="${s("breadcrumbs.label")}">
          <ol class="breadcrumbs__list">
            <li class="breadcrumbs__item"><a class="breadcrumbs__link" href="index.html">${s("common.home")}</a></li>
            <li class="breadcrumbs__item"><a class="breadcrumbs__link" href="courses.html#/list">${s("common.courses")}</a></li>
            <li class="breadcrumbs__item"><a class="breadcrumbs__link" href="courses.html?category=${r(t.slug)}#/list">${r(t.name)}</a></li>
            <li class="breadcrumbs__item"><span class="breadcrumbs__current" aria-current="page">${r(e.title)}</span></li>
          </ol>
        </nav>
        <div class="course-hero__content">
          <ul class="course-hero__badges" aria-label="${s("courseDetails.courseTags")}">
            <li class="badge badge--outline">${r(t.name)}</li>
            ${l}${o}
          </ul>
          <h1 class="course-hero__title" id="course-title">${r(e.title)}</h1>
          <p class="course-hero__text">${r(e.headline)}</p>
          <dl class="course-hero__meta">
            <div class="course-hero__meta-item course-hero__meta-item--rating">
              <dt class="u-visually-hidden">${s("common.rating")}</dt>
              <dd><span class="course-hero__stars" aria-hidden="true">${d(5)}</span> ${e.rating} <span class="u-visually-hidden">${s("courseDetails.outOf5")}</span></dd>
            </div>
            <div class="course-hero__meta-item">
              <dt class="u-visually-hidden">${s("common.reviews")}</dt>
              <dd>${s("courseDetails.reviewsCountParens",{count:c(e.reviewsCount)})}</dd>
            </div>
            <div class="course-hero__meta-item course-hero__meta-item--students">
              <dt class="u-visually-hidden">${s("common.students")}</dt>
              <dd>${s("courseDetails.studentsCount",{count:c(e.studentsCount)})}</dd>
            </div>
            <div class="course-hero__meta-item course-hero__meta-item--updated">
              <dt class="u-visually-hidden">${s("courseDetails.lastUpdated")}</dt>
              <dd><span>${s("courseDetails.updated")}</span> <time datetime="${a.iso}">${a.label}</time></dd>
            </div>
          </dl>
          <p class="course-hero__author">
            <span class="avatar" aria-hidden="true">${r(p(i.name))}</span>
            <span class="course-hero__author-text">
              <span>${s("courseDetails.createdBy")}</span> <a class="course-hero__author-link" href="#/item/${e.id}" data-scroll-to="instructor">${r(i.name)}</a>
              <span class="course-hero__author-role">${r(i.title.split(" · ")[0])}</span>
            </span>
          </p>
        </div>
        <div class="course-hero__preview">
          ${f(e.image,{className:"course-hero__media",sizes:A,alt:s("courseDetails.heroImageAlt",{title:e.title}),loading:"eager"})}
          <button class="course-hero__preview-button" type="button">${s("courseDetails.previewThisCourse")}</button>
        </div>
      </div>
    </header>`}pricingTemplate(e){const t=[s("courseDetails.includes.video",{count:e.durationHours}),s("courseDetails.includes.lessons",{lessons:e.lessonsCount,projects:e.practiceProjects}),s("courseDetails.includes.certificate"),s("courseDetails.includes.lifetime"),s("courseDetails.includes.mentor")];return`<aside class="pricing course__aside" aria-labelledby="pricing-title">
      <div class="pricing__card">
        <h2 class="u-visually-hidden" id="pricing-title">${s("courseDetails.priceAndEnrollment")}</h2>
        <p class="pricing__price">
          <span class="u-visually-hidden">${s("courseDetails.currentPrice")}</span>
          <data class="pricing__current" value="${e.price}">${m(e.price)}</data>
          <span class="u-visually-hidden">${s("courseDetails.originalPrice")}</span>
          <del class="pricing__old">${m(e.oldPrice)}</del>
          <span class="badge badge--success pricing__discount">${s("courseDetails.discountOff",{percent:e.discount})}</span>
        </p>
        <p class="pricing__deadline">${s("courseDetails.earlyBird",{days:e.earlyBirdDays})}</p>
        <a class="button button--primary pricing__enroll" href="enrollment.html?course=${e.id}">${s("courseDetails.enrollNow")}</a>
        <button class="button button--outline pricing__wishlist" type="button" data-action="wishlist" aria-pressed="false">${s("courseDetails.addToWishlist")}</button>
        <p class="pricing__guarantee">${s("courseDetails.moneyBackGuarantee")}</p>
        <h3 class="pricing__subtitle">${s("courseDetails.thisCourseIncludes")}</h3>
        <ul class="pricing__includes">
          ${t.map((i,a)=>`<li class="pricing__include pricing__include--${a+1}">${r(i)}</li>`).join("")}
        </ul>
      </div>
      <div data-slot="help"></div>
    </aside>`}tabsTemplate(e){const t=[["overview","courseDetails.overview"],["curriculum","courseDetails.curriculum"],["instructor","common.instructor"],["reviews","common.reviews"]];return`<nav class="tabs course__tabs" aria-label="${s("courseDetails.courseSections")}">
      <ul class="tabs__list">
        ${t.map(([i,a],l)=>`<li class="tabs__item"><a class="tabs__link${l?"":" tabs__link--active"}" href="#/item/${e}" data-scroll-to="${i}"${l?"":' aria-current="true"'}>${s(a)}</a></li>`).join("")}
      </ul>
    </nav>`}learnTemplate(e){return`<section class="learn" id="overview" aria-labelledby="learn-title">
      <h2 class="learn__title" id="learn-title">${s("courseDetails.whatYoullLearn")}</h2>
      <ul class="learn__list">
        ${e.learn.map(t=>`<li class="learn__item">${r(t)}</li>`).join("")}
      </ul>
    </section>`}curriculumTemplate(e,t,i){return`<section class="curriculum" id="curriculum" aria-labelledby="curriculum-title">
      <header class="curriculum__header">
        <h2 class="curriculum__title" id="curriculum-title">${s("courseDetails.courseCurriculum")}</h2>
        <p class="curriculum__totals">${s("courseDetails.totals",{modules:i.count,lessons:e.lessonsCount,duration:`${v(i.minutes)} ${s("courseDetails.totalSuffix")}`})}</p>
      </header>
      <ol class="curriculum__modules">
        ${t.map((a,l)=>this.moduleTemplate(a,l===0)).join("")}
      </ol>
    </section>`}moduleTemplate(e,t){const i=e.lessons.reduce((o,u)=>o+_(u.duration),0),a=e.lessons.length?s("courseDetails.moduleMeta",{count:e.lessons.length,duration:v(i)}):s("courseDetails.projectMeta"),l=e.lessons.length?`<table class="lessons module__lessons">
          <caption class="u-visually-hidden">${s("courseDetails.moduleLessons",{module:e.label})}</caption>
          <thead class="u-visually-hidden">
            <tr>
              <th scope="col">${s("courseDetails.lesson")}</th>
              <th scope="col">${s("courseDetails.access")}</th>
              <th scope="col">${s("courseDetails.duration")}</th>
            </tr>
          </thead>
          <tbody>
            ${e.lessons.map(o=>this.lessonTemplate(o)).join("")}
          </tbody>
        </table>`:`<p class="module__description">${r(e.summary)}</p>`;return`<li class="curriculum__module">
      <details class="module"${t?" open":""}>
        <summary class="module__summary">
          <h3 class="module__title">${r(e.label)} · ${r(e.title)}</h3>
          <span class="module__meta">${a}</span>
        </summary>
        ${l}
      </details>
    </li>`}lessonTemplate(e){const t=e.preview?`<button class="badge badge--soft lessons__preview" type="button"><span>${s("courseDetails.preview")}</span><span class="u-visually-hidden">: ${r(e.title)}</span></button>`:`<span class="u-visually-hidden">${s("courseDetails.enrolledStudentsOnly")}</span>`;return`<tr class="lessons__row">
      <th class="lessons__title" scope="row">${r(e.title)}</th>
      <td class="lessons__access">${t}</td>
      <td class="lessons__duration"><time datetime="${r(e.iso)}">${r(e.duration)}</time></td>
    </tr>`}instructorTemplate(e){const[t,i]=e.title.split(" · ");return`<section class="instructor" id="instructor" aria-labelledby="instructor-title">
      <h2 class="instructor__heading" id="instructor-title">${s("courseDetails.yourInstructor")}</h2>
      <div class="instructor__card">
        <span class="avatar avatar--lg instructor__avatar" aria-hidden="true">${r(p(e.name))}</span>
        <h3 class="instructor__name">${r(e.name)}</h3>
        <p class="instructor__title">${r(t)}${i?` · ${r(i)}`:""}</p>
        <dl class="instructor__stats">
          <div class="instructor__stat instructor__stat--rating">
            <dt class="u-visually-hidden">${s("courseDetails.instructorRating")}</dt>
            <dd>${s("courseDetails.ratingValue",{rating:e.rating})}</dd>
          </div>
          <div class="instructor__stat instructor__stat--students">
            <dt class="u-visually-hidden">${s("common.students")}</dt>
            <dd>${s("courseDetails.studentsCount",{count:c(e.studentsCount)})}</dd>
          </div>
          <div class="instructor__stat instructor__stat--courses">
            <dt class="u-visually-hidden">${s("common.courses")}</dt>
            <dd>${s("courseDetails.coursesCount",{count:e.coursesCount})}</dd>
          </div>
        </dl>
        <p class="instructor__bio">${r(e.bio)}</p>
      </div>
    </section>`}reviewsTemplate(e,t){const i=e.ratingBreakdown.map((a,l)=>`<tr class="rating-table__row">
          <th class="rating-table__stars" scope="row">${5-l} <span class="u-visually-hidden">${s("courseDetails.starsHidden")}</span><span aria-hidden="true">★</span></th>
          <td class="rating-table__bar"><meter class="rating-table__meter" min="0" max="100" value="${a}">${a}%</meter></td>
          <td class="rating-table__percent">${a}%</td>
        </tr>`).join("");return`<section class="reviews" id="reviews" aria-labelledby="reviews-title">
      <h2 class="reviews__title" id="reviews-title">${s("courseDetails.studentReviews")}</h2>
      <div class="reviews__summary">
        <p class="reviews__score">
          <span class="reviews__average">${e.rating}</span>
          <span class="reviews__stars" aria-hidden="true">${d(5)}</span>
          <span class="reviews__count">${s("courseDetails.reviewsCount",{count:c(e.reviewsCount)})}</span>
        </p>
        <table class="rating-table reviews__breakdown">
          <caption class="u-visually-hidden">${s("courseDetails.ratingDistribution")}</caption>
          <thead class="u-visually-hidden">
            <tr>
              <th scope="col">${s("courseDetails.stars")}</th>
              <th scope="col">${s("courseDetails.shareOfReviews")}</th>
              <th scope="col">${s("courseDetails.percent")}</th>
            </tr>
          </thead>
          <tbody>${i}</tbody>
        </table>
      </div>
      <ul class="reviews__list">
        ${t.map(a=>this.reviewTemplate(a,e)).join("")}
      </ul>
    </section>`}reviewTemplate(e,t){return`<li class="reviews__item">
      <article class="testimonial reviews__testimonial">
        <p class="testimonial__rating"><span class="u-visually-hidden">${s("testimonial.rated",{rating:e.rating})}</span><span class="testimonial__stars" aria-hidden="true">${d(e.rating)}</span></p>
        <blockquote class="testimonial__quote"><p>“${r(e.text)}”</p></blockquote>
        <footer class="testimonial__author">
          <span class="avatar testimonial__avatar" aria-hidden="true">${r(e.initials)}</span>
          <h3 class="testimonial__name">${r(e.author)}</h3>
          <p class="testimonial__course">${r(t.title)}</p>
        </footer>
      </article>
    </li>`}}class P{constructor(){this.service=new T,this.root=n("#course-root"),this.status=new C(n("#status")),this.requestId=0,this.currentId=null,this.view=new H(this.root,{onRetry:()=>this.show(String(this.currentId))}),this.router=new R([{path:"/item/:id",handler:e=>this.show(e)},{path:"/list",handler:()=>window.location.replace("courses.html#/list")}],{notFound:()=>this.view.renderNotFound(),defaultPath:"/item/1"})}mount(){return this.root.addEventListener("click",e=>this.handleClick(e)),this.router.start()}async show(e){if(!/^\d+$/.test(e)){this.view.renderNotFound();return}const t=Number(e);this.currentId=t;const i=++this.requestId;this.view.renderLoading(),window.scrollTo(0,0);try{const a=await this.service.getById(t),[l,o,u,y]=await Promise.all([this.service.getCategories(),this.service.getInstructor(a.instructorId),this.service.getModules(t),this.service.getReviews(t)]);if(i!==this.requestId)return;const h=l.find(w=>w.id===a.categoryId);this.view.render({course:a,category:h,instructor:o,modules:u,reviews:y}),this.updateMeta(a,h,o),this.syncWishlist(a.id),x(n("#course-title",this.root)),this.loadRelated(a,l)}catch(a){if(k.isCanceled(a)||i!==this.requestId)return;a.status===404?this.view.renderNotFound():this.view.renderError(a.message)}}async loadRelated(e,t){const i=n("#related-list",this.root),a=new I(i,{onRetry:()=>this.loadRelated(e,t)});this.likes=new S(i,{service:this.service,status:this.status}),a.renderLoading(3);try{const l=await this.service.getRelated(e);a.render(l,{categories:new Map(t.map(o=>[o.id,o.name]))})}catch(l){a.renderError(l.message)}}updateMeta(e,t,i){document.title=s("meta.courseDetails.title",{course:e.title,site:$}),n('meta[name="description"]').setAttribute("content",e.summary);let a=n("#course-jsonld");a||(a=document.createElement("script"),a.id="course-jsonld",a.type="application/ld+json",document.head.append(a)),a.textContent=JSON.stringify({"@context":"https://schema.org","@type":"Course",name:e.title,description:e.headline,courseCode:e.slug,inLanguage:"en",educationalLevel:e.level,about:t.name,provider:{"@type":"Organization",name:$},instructor:{"@type":"Person",name:i.name,jobTitle:i.title.split(" · ")[0]},aggregateRating:{"@type":"AggregateRating",ratingValue:e.rating,bestRating:5,reviewCount:e.reviewsCount},offers:{"@type":"Offer",category:"Paid",price:e.price,priceCurrency:"USD",availability:"https://schema.org/InStock"},hasCourseInstance:{"@type":"CourseInstance",courseMode:"Online",courseWorkload:`PT${e.durationHours}H`,instructor:{"@type":"Person",name:i.name}}})}syncWishlist(e){const t=n('[data-action="wishlist"]',this.root);t&&this.paintWishlist(t,b.has(e))}paintWishlist(e,t){e.setAttribute("aria-pressed",String(t)),e.textContent=s(t?"courseDetails.inWishlist":"courseDetails.addToWishlist")}handleClick(e){const t=e.target.closest("[data-scroll-to]");if(t){e.preventDefault(),this.scrollToSection(t.dataset.scrollTo);return}const i=e.target.closest('[data-action="wishlist"]');if(i){const a=i.getAttribute("aria-pressed")!=="true";b.set(this.currentId,a),this.paintWishlist(i,a)}}scrollToSection(e){const t=n(`#${e}`,this.root);if(!t)return;const i=!window.matchMedia("(prefers-reduced-motion: reduce)").matches;t.scrollIntoView({behavior:i?"smooth":"auto",block:"start"}),t.setAttribute("tabindex","-1"),t.focus({preventScroll:!0}),L(".tabs__link",this.root).forEach(a=>{const l=a.dataset.scrollTo===e;a.classList.toggle("tabs__link--active",l),l?a.setAttribute("aria-current","true"):a.removeAttribute("aria-current")})}}export{P as default};
//# sourceMappingURL=DetailsController-BArUCIfg.js.map
