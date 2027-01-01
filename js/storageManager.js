export class StoreManager {
  #storage;

  constructor(storage = window.localStorage) {
    this.#storage = storage;
  }

  save(key, data) {
    try {
      this.#storage.setItem(key, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error("Storage save failed: ", error);
      return false;
    }
  }

  get(key) {
    try {
      const data = this.#storage.getItem(key);
      return data ? JSON.parse(data) : null;
    } catch (error) {
      console.error("Storage retrieval failed: ", error);
      return null;
    }
  }

  remove(key) {
    try {
      this.#storage.removeItem(key);
      return true;
    } catch (error) {
      console.error("Storage removal failed: ", error);
      return false;
    }
  }

  clear(key) {
    this.remove(key);
  }
}
