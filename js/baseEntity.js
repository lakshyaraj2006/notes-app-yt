export class BaseEntity {
  #id;
  #createdAt;
  #updatedAt;

  constructor(id = null, createdAt = null, updatedAt = null) {
    this.#id = id ?? crypto.randomUUID();
    this.#createdAt = createdAt ?? new Date().toISOString();
    this.#updatedAt = updatedAt ?? this.#createdAt;
  }

  get id() {
    return this.#id;
  }

  get createdAt() {
    return this.#createdAt;
  }

  get updatedAt() {
    return this.#updatedAt;
  }

  touch() {
    this.#updatedAt = new Date().toISOString();
  }

  _restoreUpdatedAt(updatedAt) {
    this.#updatedAt = updatedAt;
  }
}
