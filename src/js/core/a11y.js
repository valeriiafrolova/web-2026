import { qs } from "./utils.js";

export function initSkipLink() {
  const link = qs(".skip-link");
  const main = qs("#main");
  if (!link || !main) {
    return;
  }
  main.setAttribute("tabindex", "-1");
  link.addEventListener("click", (event) => {
    event.preventDefault();
    main.focus();
    main.scrollIntoView();
  });
}

export function focusHeading(element) {
  if (!element) {
    return;
  }
  element.setAttribute("tabindex", "-1");
  element.focus({ preventScroll: false });
}
