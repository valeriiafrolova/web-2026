import{t as a}from"./main-B_-trTnT.js";import{n,e as l,t as p,i as h,m as y}from"./topicImage-DEU8wXMi.js";function d(o){const t=()=>{try{return new Set(JSON.parse(window.localStorage.getItem(o)??"[]"))}catch{return new Set}},s=e=>{try{window.localStorage.setItem(o,JSON.stringify([...e]))}catch{return}};return{has:e=>t().has(Number(e)),set(e,r){const i=t();r?i.add(Number(e)):i.delete(Number(e)),s(i)}}}const u=d("syntax:liked"),b=d("syntax:wishlist");class v{constructor(t,{service:s,status:e}){this.root=t,this.service=s,this.status=e,this.root.addEventListener("click",r=>this.handleClick(r))}paint(t,s,e){t.dataset.likes=s,t.setAttribute("aria-pressed",String(e)),t.querySelector(".course-card__like-count").textContent=n(s)}async handleClick(t){const s=t.target.closest('[data-action="like"]');if(!s||s.getAttribute("aria-busy")==="true")return;const e=Number(s.dataset.id),r=s.getAttribute("aria-pressed")==="true",i=Number(s.dataset.likes),c=Math.max(0,i+(r?-1:1));s.setAttribute("aria-busy","true"),this.paint(s,c,!r);try{const _=await this.service.setLikes(e,c);this.paint(s,_.likes,!r),u.set(e,!r)}catch{this.paint(s,i,r),this.status.show(a("likes.error"),"error")}finally{s.removeAttribute("aria-busy")}}}const m="(min-width: 1280px) 310px, (min-width: 768px) 45vw, calc(100vw - 32px)";class g{constructor(t,{onRetry:s,onClear:e}={}){this.root=t,this.onRetry=s,this.onClear=e,this.root.addEventListener("click",r=>{var i,c;r.target.closest('[data-action="retry"]')&&((i=this.onRetry)==null||i.call(this)),r.target.closest('[data-action="clear"]')&&((c=this.onClear)==null||c.call(this))})}setBusy(t){this.root.setAttribute("aria-busy",String(t))}renderLoading(t=6){this.setBusy(!0);const s=`<li class="card-list__item">
      <article class="course-card course-card--skeleton" aria-hidden="true">
        <div class="skeleton skeleton--media"></div>
        <div class="skeleton skeleton--title"></div>
        <div class="skeleton skeleton--line"></div>
        <div class="skeleton skeleton--line skeleton--short"></div>
      </article>
    </li>`;this.root.innerHTML=`<li class="u-visually-hidden" role="status">${a("states.loadingCourses")}</li>${s.repeat(t)}`}renderError(t){this.setBusy(!1),this.root.innerHTML=`<li class="card-list__item card-list__item--full">
      <div class="state state--error" role="alert">
        <p class="state__title">${a("states.errorTitle")}</p>
        <p class="state__text">${l(t)}</p>
        <button class="button button--outline state__action" type="button" data-action="retry">${a("states.retry")}</button>
      </div>
    </li>`}renderNotFound(){this.setBusy(!1),this.root.innerHTML=`<li class="card-list__item card-list__item--full">
      <div class="state" role="alert">
        <p class="state__title">${a("states.notFoundTitle")}</p>
        <p class="state__text">${a("states.notFoundText")}</p>
        <a class="button button--outline state__action" href="courses.html#/list">${a("states.backToCourses")}</a>
      </div>
    </li>`}renderEmpty({clearable:t=!1}={}){this.setBusy(!1),this.root.innerHTML=`<li class="card-list__item card-list__item--full">
      <div class="state">
        <p class="state__title">${a("states.emptyTitle")}</p>
        <p class="state__text">${a("states.emptyText")}</p>
        ${t?`<button class="button button--outline state__action" type="button" data-action="clear">${a("states.clearFilters")}</button>`:""}
      </div>
    </li>`}render(t,{categories:s=new Map,clearable:e=!1}={}){if(!t.length){this.renderEmpty({clearable:e});return}this.setBusy(!1),this.root.innerHTML=t.map(r=>this.cardTemplate(r,s)).join("")}cardTemplate(t,s){const e=u.has(t.id);return`<li class="card-list__item">
      <article class="course-card course-card--${l(t.image)}" data-id="${t.id}">
        ${p(t.image,{className:"course-card__media",sizes:m})}
        <button class="course-card__like" type="button" data-action="like" data-id="${t.id}" data-likes="${t.likes}" aria-pressed="${e}" aria-label="${l(a("likes.like",{title:t.title}))}">
          <span class="course-card__like-count">${n(t.likes)}</span><span class="u-visually-hidden"> ${a("likes.count")}</span>
        </button>
        <div class="course-card__body">
          <p class="badge badge--outline course-card__category">${l(s.get(t.categoryId)??"")}</p>
          <h3 class="course-card__title">${l(t.title)}</h3>
          <p class="course-card__description">${l(t.summary)}</p>
          <p class="course-card__author">
            <span class="avatar avatar--sm" aria-hidden="true">${l(h(t.instructorName))}</span>
            <span class="u-visually-hidden">${a("courseCard.instructor")}</span> ${l(t.instructorName)}
          </p>
          <ul class="course-card__meta">
            <li class="course-card__meta-item course-card__meta-item--rating"><span class="u-visually-hidden">${a("courseCard.rating")}</span> ${t.rating}</li>
            <li class="course-card__meta-item course-card__meta-item--lessons">${a("courseCard.lessons",{count:t.lessonsCount})}</li>
            <li class="course-card__meta-item course-card__meta-item--duration">${a("courseCard.hours",{count:t.durationHours})}</li>
          </ul>
        </div>
        <footer class="course-card__footer">
          <a class="course-card__link" href="course-details.html#/item/${t.id}"><span>${a("courseCard.viewDetails")}</span><span class="u-visually-hidden">: ${l(t.title)}</span></a>
          <p class="course-card__price"><span class="u-visually-hidden">${a("courseCard.price")}</span> <data value="${t.price}">${y(t.price)}</data></p>
        </footer>
      </article>
    </li>`}}export{g as L,v as a,b as w};
//# sourceMappingURL=ListView-CLb2aRNp.js.map
