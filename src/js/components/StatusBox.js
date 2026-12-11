export class StatusBox {
  constructor(root, { delay = 5000 } = {}) {
    this.root = root;
    this.delay = delay;
    this.timer = null;
  }

  show(message, type = "info") {
    clearTimeout(this.timer);
    this.root.textContent = message;
    this.root.className = `status status--visible status--${type}`;
    this.timer = setTimeout(() => this.hide(), this.delay);
  }

  hide() {
    this.root.className = "status";
    this.root.textContent = "";
  }
}
