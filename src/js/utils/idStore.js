export function createIdStore(key) {
  const read = () => {
    try {
      return new Set(JSON.parse(window.localStorage.getItem(key) ?? "[]"));
    } catch {
      return new Set();
    }
  };

  const write = (ids) => {
    try {
      window.localStorage.setItem(key, JSON.stringify([...ids]));
    } catch {
      return;
    }
  };

  return {
    has: (id) => read().has(Number(id)),
    set(id, active) {
      const ids = read();
      if (active) {
        ids.add(Number(id));
      } else {
        ids.delete(Number(id));
      }
      write(ids);
    }
  };
}

export const likedStore = createIdStore("syntax:liked");
export const wishlistStore = createIdStore("syntax:wishlist");
