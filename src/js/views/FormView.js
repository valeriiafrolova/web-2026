import { t } from "../core/i18n.js";

export class FormView {
  constructor(form, { service, storageKey = "draft:enrollment", mapValues = (values) => values, onSuccess }) {
    this.form = form;
    this.service = service;
    this.storageKey = storageKey;
    this.mapValues = mapValues;
    this.onSuccess = onSuccess;
    this.pending = false;
    this.persist = true;
    this.submit = form.querySelector('[type="submit"]');
    this.status = form.querySelector("[data-status]");
    this.form.setAttribute("novalidate", "");
    this.restoreDraft();
    this.form.addEventListener("input", (event) => this.handleInput(event));
    this.form.addEventListener("focusout", (event) => this.handleBlur(event));
    this.form.addEventListener("submit", (event) => this.handleSubmit(event));
  }

  fields() {
    return [...this.form.elements].filter((el) => el.name && el.type !== "hidden" && el.type !== "submit");
  }

  values() {
    return Object.fromEntries(new FormData(this.form).entries());
  }

  draftValues() {
    const draft = {};
    this.fields().forEach((el) => {
      if (el.type === "checkbox" || el.type === "radio") {
        if (el.checked) {
          draft[el.name] = el.value;
        }
      } else if (el.value) {
        draft[el.name] = el.value;
      }
    });
    return draft;
  }

  saveDraft() {
    if (!this.persist) {
      return;
    }
    try {
      window.localStorage.setItem(this.storageKey, JSON.stringify(this.draftValues()));
    } catch {
      this.persist = false;
    }
  }

  clearDraft() {
    try {
      window.localStorage.removeItem(this.storageKey);
    } catch {
      this.persist = false;
    }
  }

  restoreDraft() {
    let draft = null;
    try {
      draft = JSON.parse(window.localStorage.getItem(this.storageKey) ?? "null");
    } catch {
      return;
    }
    if (!draft) {
      return;
    }
    this.fields().forEach((el) => {
      if (el.type === "checkbox" || el.type === "radio") {
        el.checked = draft[el.name] === el.value;
      } else {
        el.value = draft[el.name] ?? "";
      }
    });
  }

  handleInput(event) {
    this.saveDraft();
    if (event.target.getAttribute("aria-invalid") === "true") {
      this.validateField(event.target);
    }
  }

  handleBlur(event) {
    const field = event.target;
    if (this.fields().includes(field) && field.type !== "checkbox" && field.value) {
      this.validateField(field);
    }
  }

  setStatus(message, state = "") {
    this.status.textContent = message;
    this.status.dataset.state = state;
  }

  showError(field, message) {
    field.setAttribute("aria-invalid", message ? "true" : "false");
    const box = this.form.querySelector(`[data-error-for="${field.name}"]`);
    if (!box) {
      return;
    }
    box.textContent = message;
    box.hidden = !message;
    const ids = new Set((field.getAttribute("aria-describedby") ?? "").split(" ").filter(Boolean));
    if (message) {
      ids.add(box.id);
    } else {
      ids.delete(box.id);
    }
    if (ids.size) {
      field.setAttribute("aria-describedby", [...ids].join(" "));
    } else {
      field.removeAttribute("aria-describedby");
    }
  }

  messageFor(field) {
    const { validity } = field;
    if (validity.valueMissing) {
      return t(field.type === "checkbox" ? "form.mustAgree" : "form.required");
    }
    if (validity.typeMismatch) {
      return t(field.type === "email" ? "form.invalidEmail" : "form.invalid");
    }
    if (validity.patternMismatch) {
      return t(field.dataset.patternMessage ?? "form.pattern");
    }
    if (validity.tooShort) {
      return t("form.tooShort", { count: field.minLength });
    }
    if (validity.tooLong) {
      return t("form.tooLong", { count: field.maxLength });
    }
    return t("form.invalid");
  }

  validateField(field) {
    const valid = field.checkValidity();
    this.showError(field, valid ? "" : this.messageFor(field));
    return valid;
  }

  validate() {
    let firstInvalid = null;
    this.fields().forEach((field) => {
      const valid = this.validateField(field);
      if (!valid && !firstInvalid) {
        firstInvalid = field;
      }
    });
    firstInvalid?.focus();
    return !firstInvalid;
  }

  setEnabled(enabled) {
    this.submit.disabled = !enabled;
  }

  async handleSubmit(event) {
    event.preventDefault();
    if (this.pending) {
      return;
    }
    this.setStatus("");
    if (!this.validate()) {
      this.setStatus(t("form.fixErrors"), "error");
      return;
    }
    this.pending = true;
    this.submit.disabled = true;
    this.submit.setAttribute("aria-busy", "true");
    try {
      const created = await this.service.create(this.mapValues(this.values()));
      this.clearDraft();
      this.form.reset();
      this.fields().forEach((field) => this.showError(field, ""));
      this.setStatus(t("enrollment.success"), "success");
      this.onSuccess?.(created);
    } catch (error) {
      this.setStatus(error.message, "error");
    } finally {
      this.pending = false;
      this.submit.disabled = false;
      this.submit.removeAttribute("aria-busy");
    }
  }
}
