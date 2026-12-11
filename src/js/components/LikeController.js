import { t } from "../core/i18n.js";
import { number } from "../utils/format.js";
import { likedStore } from "../utils/idStore.js";

export class LikeController {
  constructor(root, { service, status }) {
    this.root = root;
    this.service = service;
    this.status = status;
    this.root.addEventListener("click", (event) => this.handleClick(event));
  }

  paint(button, likes, liked) {
    button.dataset.likes = likes;
    button.setAttribute("aria-pressed", String(liked));
    button.querySelector(".course-card__like-count").textContent = number(likes);
  }

  async handleClick(event) {
    const button = event.target.closest('[data-action="like"]');
    if (!button || button.getAttribute("aria-busy") === "true") {
      return;
    }

    const id = Number(button.dataset.id);
    const wasLiked = button.getAttribute("aria-pressed") === "true";
    const previous = Number(button.dataset.likes);
    const next = Math.max(0, previous + (wasLiked ? -1 : 1));

    button.setAttribute("aria-busy", "true");
    this.paint(button, next, !wasLiked);

    try {
      const updated = await this.service.setLikes(id, next);
      this.paint(button, updated.likes, !wasLiked);
      likedStore.set(id, !wasLiked);
    } catch {
      this.paint(button, previous, wasLiked);
      this.status.show(t("likes.error"), "error");
    } finally {
      button.removeAttribute("aria-busy");
    }
  }
}
