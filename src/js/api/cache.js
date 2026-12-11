const PREFIX = "syntax:cache:";

function pickStorage() {
  try {
    const storage = window.localStorage;
    storage.setItem(`${PREFIX}probe`, "1");
    storage.removeItem(`${PREFIX}probe`);
    return storage;
  } catch {
    return null;
  }
}

export class RequestCache {
  constructor({ ttl = 60_000, storage = null } = {}) {
    this.ttl = ttl;
    this.storage = storage;
    this.map = new Map();
  }

  static key(url, params = {}) {
    const search = new URLSearchParams();
    Object.keys(params)
      .sort()
      .forEach((name) => {
        const value = params[name];
        (Array.isArray(value) ? value : [value]).forEach((item) => search.append(name, item));
      });
    return `${url}?${search.toString()}`;
  }

  read(key) {
    const entry = this.map.get(key);
    if (entry) {
      return entry;
    }
    try {
      const raw = this.storage?.getItem(PREFIX + key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  get(key) {
    const entry = this.read(key);
    if (!entry) {
      return null;
    }
    if (Date.now() - entry.time > this.ttl) {
      this.delete(key);
      return null;
    }
    return entry.value;
  }

  set(key, value) {
    const entry = { value, time: Date.now() };
    this.map.set(key, entry);
    try {
      this.storage?.setItem(PREFIX + key, JSON.stringify(entry));
    } catch {
      this.storage = null;
    }
  }

  delete(key) {
    this.map.delete(key);
    try {
      this.storage?.removeItem(PREFIX + key);
    } catch {
      this.storage = null;
    }
  }

  clear() {
    this.map.clear();
    if (!this.storage) {
      return;
    }
    try {
      Object.keys(this.storage)
        .filter((name) => name.startsWith(PREFIX))
        .forEach((name) => this.storage.removeItem(name));
    } catch {
      this.storage = null;
    }
  }
}

export const requestCache = new RequestCache({ ttl: 60_000, storage: pickStorage() });
