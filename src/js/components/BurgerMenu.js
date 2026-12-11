import { qs } from "../core/utils.js";
import { t } from "../core/i18n.js";

const DESKTOP_QUERY = "(min-width: 768px)";

export default class BurgerMenu {
  constructor() {
    this.button = qs(".header__burger");
    this.menu = qs("#site-menu");
    this.query = window.matchMedia(DESKTOP_QUERY);
  }

  mount() {
    if (!this.button || !this.menu) {
      return;
    }
    this.button.addEventListener("click", () => this.toggle());
    this.menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        this.close();
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && this.isOpen()) {
        this.close();
        this.button.focus();
      }
    });
    document.addEventListener("click", (event) => {
      if (this.isOpen() && !event.target.closest(".header")) {
        this.close();
      }
    });
    this.query.addEventListener("change", (event) => {
      if (event.matches) {
        this.close();
      }
    });
  }

  isOpen() {
    return this.button.getAttribute("aria-expanded") === "true";
  }

  toggle() {
    if (this.isOpen()) {
      this.close();
    } else {
      this.open();
    }
  }

  open() {
    this.menu.classList.add("header__menu--open");
    this.button.setAttribute("aria-expanded", "true");
    this.button.setAttribute("aria-label", t("header.closeMenu"));
    this.button.firstElementChild.innerHTML = "&#10005;";
  }

  close() {
    this.menu.classList.remove("header__menu--open");
    this.button.setAttribute("aria-expanded", "false");
    this.button.setAttribute("aria-label", t("header.openMenu"));
    this.button.firstElementChild.innerHTML = "&#9776;";
  }
}
