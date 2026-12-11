export class HashRouter {
  constructor(routes, { notFound, defaultPath = "/" } = {}) {
    this.routes = routes.map(({ path, handler }) => ({
      handler,
      pattern: new RegExp(`^${path.replace(/:\w+/g, "([^/]+)")}$`)
    }));
    this.notFound = notFound;
    this.defaultPath = defaultPath;
    this.onHashChange = () => this.resolve();
  }

  start() {
    if (!window.location.hash) {
      const { pathname, search } = window.location;
      window.history.replaceState(window.history.state, "", `${pathname}${search}#${this.defaultPath}`);
    }
    window.addEventListener("hashchange", this.onHashChange);
    return this.resolve();
  }

  stop() {
    window.removeEventListener("hashchange", this.onHashChange);
  }

  currentPath() {
    return window.location.hash.slice(1) || this.defaultPath;
  }

  navigate(path) {
    window.location.hash = path;
  }

  resolve() {
    const path = this.currentPath();
    for (const route of this.routes) {
      const match = path.match(route.pattern);
      if (match) {
        return route.handler(...match.slice(1).map(decodeURIComponent));
      }
    }
    return this.notFound?.(path);
  }
}
